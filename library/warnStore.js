import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const WARN_FILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'database', 'warn.json');
export const MAX_WARNINGS = 3;

export function readWarnings() {
  try {
    const data = JSON.parse(fs.readFileSync(WARN_FILE, 'utf8'));
    return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
  } catch {
    return {};
  }
}

export function saveWarnings(data) {
  fs.mkdirSync(path.dirname(WARN_FILE), { recursive: true });
  fs.writeFileSync(WARN_FILE, JSON.stringify(data, null, 2));
}

export const stripDevice = jid => String(jid || '').replace(/:\d+(?=@)/, '');
export const phoneDigits = jid => stripDevice(jid).split('@')[0].replace(/\D/g, '');

export function participantIds(participant) {
  return [participant?.id, participant?.jid, participant?.lid, participant?.phoneNumber]
    .filter(Boolean)
    .map(stripDevice);
}

export function findParticipant(participants, targetJid) {
  const target = stripDevice(targetJid);
  const targetDigits = phoneDigits(targetJid);
  return (participants || []).find(participant =>
    participantIds(participant).some(id => id === target || (targetDigits.length >= 7 && phoneDigits(id) === targetDigits))
  );
}

export function resolveTarget(m, text) {
  const mentioned = m.mentionedJid?.[0];
  if (mentioned) return mentioned;
  if (m.quoted?.sender) return m.quoted.sender;
  const digits = String(text || '').replace(/\D/g, '');
  return digits.length >= 7 ? `${digits}@s.whatsapp.net` : '';
}

/**
 * Mention yang valid: teks "@angka" harus sama dengan bagian user dari JID yang dikirim di
 * daftar mentions. Memakai JID peserta grup (bisa LID) supaya WhatsApp menampilkan nama,
 * bukan nomor mentah.
 */
export function mentionFor(participant, fallbackJid = '') {
  const jid = stripDevice(participant?.id || participant?.jid || fallbackJid);
  return { jid, tag: `@${jid.split('@')[0]}` };
}

export function warnKeyFor(participant, fallbackJid = '') {
  return stripDevice(participant?.id || participant?.jid || fallbackJid);
}

/** Cari catatan warn lama yang tersimpan dengan salah satu ID peserta (LID / nomor). */
export function findStoredKeys(warnings, participant, fallbackJid = '') {
  const ids = new Set(participant ? participantIds(participant) : [stripDevice(fallbackJid)]);
  return Object.keys(warnings).filter(key => ids.has(stripDevice(key)));
}
