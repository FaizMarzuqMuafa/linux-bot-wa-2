import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

// Pemeriksaan sisi-proses-bot: index.js memuat modul ini paling awal.
// Dengan begitu file lain tidak bisa diubah lalu dijalankan lewat `node index.js` + env palsu.
// Kunci publik harus sama dengan di integrity-bootstrap.js (scripts/sign-release.js ikut memeriksanya).
const PUBLIC_KEY_PEM = "-----BEGIN PUBLIC KEY-----\nMCowBQYDK2VwAyEAxVnCm0PmwZk9vZrWU6MSLUvlgxqtqFBDBuSHEo8SoSE=\n-----END PUBLIC KEY-----\n";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHA256_HEX = /^[a-f0-9]{64}$/;
const REQUIRED_FILES = Object.freeze([
  'integrity-bootstrap.js',
  'integrity-monitor.js',
  'package.json',
  'index.js',
  'plugins/xeryuu-command-engine.js',
  'library/integrity-monitor-core.js',
  'library/integrity-notification.js',
  'library/integrity-guard.js'
]);

const die = message => {
  console.error(`[SECURITY] ${message}`);
  process.exit(78);
};

function verifySignedRelease() {
  const manifestPath = path.join(ROOT, 'library', 'database', 'release-manifest.json');
  const signaturePath = path.join(ROOT, 'library', 'database', 'release-manifest.sig');
  let bytes;
  let signature;
  try {
    bytes = fs.readFileSync(manifestPath);
    signature = Buffer.from(fs.readFileSync(signaturePath, 'utf8').trim(), 'base64');
  } catch {
    die('Manifest atau tanda tangan rilis tidak dapat dibaca. Proses bot dihentikan.');
  }

  let valid = false;
  try { valid = crypto.verify(null, bytes, crypto.createPublicKey(PUBLIC_KEY_PEM), signature); } catch { valid = false; }
  if (!valid) die('Tanda tangan manifest tidak cocok. Proses bot dihentikan.');

  let manifest;
  try { manifest = JSON.parse(bytes.toString('utf8')); } catch { die('Manifest bukan JSON yang valid.'); }
  const files = manifest && manifest.algorithm === 'Ed25519 + SHA-256' ? manifest.files : null;
  if (!files || typeof files !== 'object') die('Format manifest tidak didukung.');
  for (const required of REQUIRED_FILES) {
    if (!SHA256_HEX.test(String(files[required] || '').toLowerCase())) die(`Manifest tidak mencantumkan file wajib: ${required}.`);
  }

  let realRoot = ROOT;
  try { realRoot = fs.realpathSync(ROOT); } catch { /* pakai ROOT apa adanya */ }

  const findings = [];
  for (const [relative, expectedRaw] of Object.entries(files)) {
    const expected = String(expectedRaw || '').toLowerCase();
    const fullPath = path.resolve(ROOT, relative);
    if (!SHA256_HEX.test(expected) || !fullPath.startsWith(ROOT + path.sep)) {
      findings.push(`${relative}: entri manifest tidak valid`);
      continue;
    }
    try {
      const realFile = fs.realpathSync(fullPath);
      if (!realFile.startsWith(realRoot + path.sep)) {
        findings.push(`${relative}: path keluar dari folder bot`);
        continue;
      }
      const actual = crypto.createHash('sha256').update(fs.readFileSync(fullPath)).digest('hex');
      if (actual !== expected) findings.push(`${relative}: hash berubah`);
    } catch {
      findings.push(`${relative}: file hilang/tidak dapat dibaca`);
    }
  }
  if (findings.length) {
    const shown = findings.slice(0, 15);
    const more = findings.length > shown.length ? `\n- ...dan ${findings.length - shown.length} file lain` : '';
    die(`Verifikasi rilis gagal (${findings.length} file):\n- ${shown.join('\n- ')}${more}`);
  }
}

// Sesi developer ditandai bootstrap lewat simbol di memori proses (tidak bisa dipalsukan lewat env var).
const developerSession = globalThis[Symbol.for('xeryuu.integrity.developer-session')] === true;
const startedByBootstrap = process.env.XERYUU_BOOTSTRAP_VERIFIED === '1' && process.env.XERYUU_INTEGRITY_CHILD === '1';

if (!developerSession) {
  if (!startedByBootstrap) die('index.js harus dijalankan lewat integrity-bootstrap.js (npm start).');
  // Mode non-developer: proses bot hanya sah bila dibuat oleh integrity monitor (punya kanal IPC).
  if (typeof process.send !== 'function') die('Proses bot tidak dibuat oleh integrity monitor. Jalankan lewat npm start.');
  verifySignedRelease();
}
