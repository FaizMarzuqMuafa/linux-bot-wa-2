import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PREMIUM_FILE = path.join(ROOT, 'library', 'database', 'premium.json');
const EXPIRY_FILE = path.join(ROOT, 'library', 'database', 'premium-expiry.json');

const UNIT_MS = Object.freeze({ d: 1000, m: 60_000, j: 3_600_000, h: 86_400_000 });
const MAX_DURATION_MS = 3650 * UNIT_MS.h;
const TOKEN = /(\d+)\s*([dmjh])/gi;
const WHOLE = /^\s*(?:\d+\s*[dmjh]\s*)+$/i;

let cache = null;

export function parseDuration(value) {
  const raw = String(value ?? '').trim();
  if (!WHOLE.test(raw)) return null;
  let total = 0;
  for (const [, amount, unit] of raw.matchAll(TOKEN)) total += Number(amount) * UNIT_MS[unit.toLowerCase()];
  if (!Number.isFinite(total) || total <= 0 || total > MAX_DURATION_MS) return null;
  return total;
}

export function splitTargetAndDuration(input) {
  const raw = String(input ?? '').trim();
  const pipe = raw.indexOf('|');
  if (pipe !== -1) return { target: raw.slice(0, pipe).trim(), durationText: raw.slice(pipe + 1).trim() };
  if (WHOLE.test(raw)) return { target: '', durationText: raw };
  return { target: raw, durationText: '' };
}

export function formatRemaining(ms) {
  let left = Math.max(0, Math.ceil(Number(ms) / 1000));
  const parts = [];
  for (const [label, size] of [['hari', 86400], ['jam', 3600], ['menit', 60], ['detik', 1]]) {
    const amount = Math.floor(left / size);
    left -= amount * size;
    if (amount) parts.push(`${amount} ${label}`);
  }
  return parts.slice(0, 3).join(' ') || '0 detik';
}

export function formatExpiryDate(timestamp) {
  return new Date(timestamp).toLocaleString('id-ID', {
    timeZone: 'Asia/Jakarta',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }) + ' WIB';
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

async function loadExpiry(file = EXPIRY_FILE) {
  if (cache && cache.file === file) return cache.map;
  let map = {};
  try {
    const parsed = JSON.parse(await fs.readFile(file, 'utf8'));
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) map = parsed;
  } catch (error) {
    if (error?.code !== 'ENOENT') console.error('[PREMIUM-EXPIRY] gagal membaca:', error.message);
  }
  cache = { file, map };
  return map;
}

export async function getExpiry(jids, file = EXPIRY_FILE) {
  const map = await loadExpiry(file);
  const values = (Array.isArray(jids) ? jids : [jids]).map(jid => Number(map[jid])).filter(Number.isFinite);
  return values.length ? Math.max(...values) : null;
}

export async function setExpiry(jids, expiresAt, file = EXPIRY_FILE) {
  const map = await loadExpiry(file);
  for (const jid of Array.isArray(jids) ? jids : [jids]) {
    if (expiresAt == null) delete map[jid];
    else map[jid] = expiresAt;
  }
  await atomicWriteJson(file, map);
}

export async function purgeExpiredPremium(premiumList, { premiumFile = PREMIUM_FILE, expiryFile = EXPIRY_FILE } = {}) {
  const map = await loadExpiry(expiryFile);
  const now = Date.now();
  const expired = Object.keys(map).filter(jid => Number(map[jid]) <= now);
  if (!expired.length) return [];

  for (const jid of expired) delete map[jid];
  const expiredSet = new Set(expired);

  if (Array.isArray(premiumList)) {
    const kept = premiumList.filter(jid => !expiredSet.has(jid));
    premiumList.splice(0, premiumList.length, ...kept);
  }

  try {
    const stored = JSON.parse(await fs.readFile(premiumFile, 'utf8'));
    if (Array.isArray(stored)) await atomicWriteJson(premiumFile, stored.filter(jid => !expiredSet.has(jid)));
  } catch (error) {
    if (error?.code !== 'ENOENT') console.error('[PREMIUM-EXPIRY] gagal memperbarui premium.json:', error.message);
  }
  await atomicWriteJson(expiryFile, map).catch(error => console.error('[PREMIUM-EXPIRY] gagal menyimpan:', error.message));
  return expired;
}

export default { parseDuration, splitTargetAndDuration, formatRemaining, formatExpiryDate, getExpiry, setExpiry, purgeExpiredPremium };
