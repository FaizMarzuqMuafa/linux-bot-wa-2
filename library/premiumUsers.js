import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import userBanService from './userBan.js';
import { getExpiry, setExpiry } from './premiumExpiry.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_FILE = path.join(ROOT, 'library', 'database', 'premium.json');
const normalizeJid = userBanService.normalizeJid;

function pnDigits(value) {
  const jid = normalizeJid(value);
  if (!jid) return '';
  const domain = jid.slice(jid.lastIndexOf('@') + 1);
  if (domain !== 's.whatsapp.net' && domain !== 'c.us') return '';
  return jid.slice(0, jid.lastIndexOf('@')).replace(/\D/g, '');
}

function sameIdentity(left, right) {
  const a = normalizeJid(left);
  const b = normalizeJid(right);
  if (!a || !b) return false;
  if (a === b) return true;
  const aNumber = pnDigits(a);
  const bNumber = pnDigits(b);
  return Boolean(aNumber && bNumber && aNumber === bNumber);
}

function participantJids(participant) {
  if (!participant || typeof participant !== 'object') return [];
  return [participant.id, participant.jid, participant.lid, participant.phoneNumber, participant.pn]
    .filter(Boolean)
    .map(normalizeJid)
    .filter(isUserJid);
}

function isUserJid(value) {
  const jid = normalizeJid(value);
  return Boolean(jid && /^(?:[0-9]{5,20}|[0-9a-z._-]{1,100})@(?:s\.whatsapp\.net|c\.us|lid)$/i.test(jid));
}

function firstUserJid(values) {
  for (const value of values) {
    const jid = normalizeJid(value);
    if (isUserJid(jid)) return jid;
  }
  return '';
}

function collectRawTarget({ mentionedJids, quoted, input }) {
  const mentioned = firstUserJid(Array.isArray(mentionedJids) ? mentionedJids : [mentionedJids]);
  if (mentioned) return { jid: mentioned, source: 'mention' };

  const raw = String(input || '').trim();
  const jidMatch = raw.match(/[0-9a-z._-]+@(?:s\.whatsapp\.net|c\.us|lid)/i);
  if (jidMatch) {
    const jid = normalizeJid(jidMatch[0]);
    if (isUserJid(jid)) return { jid, source: 'input' };
  }
  const number = raw.replace(/\D/g, '');
  if (number.length >= 7 && number.length <= 15) return { jid: normalizeJid(number), source: 'input' };

  const quotedTarget = firstUserJid([
    quoted?.sender,
    quoted?.participant,
    quoted?.key?.participant,
    quoted?.key?.participantAlt
  ]);
  if (quotedTarget) return { jid: quotedTarget, source: 'quoted' };
  return { jid: '', source: '' };
}

async function expandIdentityAliases({ conn, target, source, message, quoted, metadata }) {
  const candidates = new Set([normalizeJid(target)].filter(Boolean));
  const push = value => {
    const jid = normalizeJid(value);
    if (isUserJid(jid)) candidates.add(jid);
  };

  if (source === 'quoted') {
    for (const value of [
      quoted?.sender,
      quoted?.participant,
      quoted?.key?.participant,
      quoted?.key?.participantAlt
    ]) push(value);
  }

  const participantSource = message?.metadata?.participants || metadata?.participants || [];
  const participants = Array.isArray(participantSource) ? participantSource : [];
  const initial = [...candidates];
  for (const participant of participants) {
    const ids = participantJids(participant);
    const matches = ids.some(id => initial.some(candidate => sameIdentity(id, candidate)));
    const participantPhone = ids.map(pnDigits).find(Boolean);
    const targetPhone = initial.map(pnDigits).find(Boolean);
    if (matches || (participantPhone && targetPhone && participantPhone === targetPhone)) {
      for (const id of ids) push(id);
    }
  }

  for (const candidate of [...candidates]) {
    const mapping = conn?.signalRepository?.lidMapping || conn?.lidMapping;
    const candidateIsLid = /@(?:hosted\.)?lid$/i.test(candidate);
    const methodName = candidateIsLid ? 'getPNForLID' : (pnDigits(candidate) ? 'getLIDForPN' : '');
    if (!methodName) continue;
    const sources = [
      [mapping, mapping?.[methodName]],
      [conn, conn?.[methodName]]
    ];
    for (const [owner, mapper] of sources) {
      if (typeof mapper !== 'function') continue;
      try {
        const result = await mapper.call(owner, candidate);
        const mappedValue = typeof result === 'string'
          ? result
          : result?.jid || result?.phoneNumber || result?.pn || result?.lid || result?.id;
        const mapped = normalizeJid(mappedValue);
        if (isUserJid(mapped)) candidates.add(mapped);
      } catch {}
    }
  }

  return [...candidates];
}

function flattenConfiguredIdentities(values) {
  const flatten = value => {
    if (Array.isArray(value)) return value.flatMap(flatten);
    if (value && typeof value === 'object') {
      return [value.id, value.jid, value.lid, value.phoneNumber, value.pn]
        .filter(Boolean).flatMap(flatten);
    }
    const jid = normalizeJid(value);
    return isUserJid(jid) ? [jid] : [];
  };
  return [...new Set(flatten(values))];
}

async function atomicWriteJson(file, value) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const temp = `${file}.${process.pid}.${Date.now()}.tmp`;
  try {
    await fs.writeFile(temp, `${JSON.stringify(value, null, 2)}\n`, { encoding: 'utf8', mode: 0o600 });
    await fs.rename(temp, file);
  } catch (error) {
    await fs.rm(temp, { force: true }).catch(() => {});
    throw error;
  }
}

export async function addPremiumUser({
  conn,
  message,
  mentionedJids,
  quoted,
  input,
  premiumList,
  ownerJids = [],
  botJids = [],
  metadata,
  durationMs = null,
  file = DEFAULT_FILE
} = {}) {
  const { jid: target, source } = collectRawTarget({ mentionedJids, quoted, input });
  if (!target) return { status: 'invalid' };

  const aliases = await expandIdentityAliases({ conn, target, source, message, quoted, metadata });
  if (!aliases.length) return { status: 'invalid' };

  const botIdentities = flattenConfiguredIdentities([
    ...flattenConfiguredIdentities(botJids),
    conn?.user?.id,
    conn?.user?.lid
  ]);
  if (aliases.some(alias => botIdentities.some(bot => sameIdentity(alias, bot)))) {
    return { status: 'bot', aliases };
  }

  let current;
  try {
    const raw = await fs.readFile(file, 'utf8');
    current = JSON.parse(raw);
  } catch (error) {
    if (error?.code === 'ENOENT') current = Array.isArray(premiumList) ? [...premiumList] : [];
    else throw new Error(`premium.json tidak bisa dibaca: ${error.message}`);
  }
  if (!Array.isArray(current)) throw new TypeError('Format premium.json harus berupa array JID.');

  const normalizedCurrent = [...new Set(current.map(normalizeJid).filter(isUserJid))];
  const next = [...new Set([...normalizedCurrent, ...aliases])];
  const hasNewAlias = next.some(alias => !normalizedCurrent.includes(alias));
  const wasPremium = aliases.some(alias => normalizedCurrent.includes(alias));
  const currentExpiry = wasPremium ? await getExpiry(aliases) : null;
  const timed = Number.isFinite(durationMs) && durationMs > 0;

  let status;
  let expiresAt = null;
  if (timed) {
    if (wasPremium && currentExpiry == null) {
      status = 'permanent';
    } else {
      expiresAt = Math.max(currentExpiry ?? 0, Date.now()) + durationMs;
      status = wasPremium ? 'extended' : 'added';
    }
  } else if (wasPremium && currentExpiry != null) {
    status = 'upgraded';
  } else {
    status = hasNewAlias ? 'added' : 'exists';
  }

  if (hasNewAlias && status !== 'permanent') await atomicWriteJson(file, next);
  if (status !== 'permanent' && status !== 'exists') await setExpiry(aliases, expiresAt);

  if (Array.isArray(premiumList) && status !== 'permanent') premiumList.splice(0, premiumList.length, ...next);

  const phoneJid = aliases.find(alias => pnDigits(alias));
  return { status, aliases, primary: phoneJid || aliases[0], expiresAt };
}

export default { addPremiumUser };
