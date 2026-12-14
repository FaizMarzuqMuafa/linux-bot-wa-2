// Memasang dependensi baileys sc_mornye (vendor/cantarelllaa) di folder itu sendiri.
//
// Kenapa terpisah dari `npm install` utama:
//  - Baileys utama Xeryuu tidak boleh terganggu. Paket ini TIDAK ada di dependencies package.json,
//    jadi gagal/lambatnya instalasi ini tidak pernah menggagalkan instalasi atau start bot.
//  - WAProto menyimpan semua tipe protobuf di registri global milik instance protobufjs-nya
//    (protobuf.roots.default). Dua WAProto yang berbagi satu instance protobufjs saling menimpa
//    tipe satu sama lain. Dengan memasang protobufjs di dalam vendor/cantarelllaa/node_modules,
//    paket ini mendapat instance sendiri dan tidak menyentuh proto Baileys utama.
//  - --ignore-scripts: skrip install paket pihak ketiga tidak dijalankan.
//
// Dipanggil otomatis (non-fatal) oleh scripts/ensure-deps.js, atau manual:
//   node scripts/install-vendor-baileys.js
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VENDOR_DIR = path.join(ROOT, 'vendor', 'cantarelllaa');
const FAIL_MARKER = path.join(VENDOR_DIR, '.install-failed');
const RETRY_AFTER_MS = 6 * 60 * 60 * 1000;
const INSTALL_TIMEOUT_MS = 5 * 60 * 1000;

// Paket yang dimuat lib/Utils + WAProto dan harus ada di dalam vendor/cantarelllaa/node_modules.
export const REQUIRED_PACKAGES = [
  'protobufjs', '@hapi/boom', 'axios', 'pino', 'libsignal', 'lodash', 'lru-cache',
  'async-mutex', '@cacheable/node-cache', 'music-metadata', 'cheerio', 'fflate'
];

// Log fitur ini tanpa tag. Proses/peringatan berwarna kuning, kalau berhasil berwarna hijau
// (keduanya mengikuti NO_COLOR) dan tidak menyebut nama sumber script.
const yellow = value => (process.env.NO_COLOR ? String(value) : `\u001b[33m${String(value)}\u001b[0m`);
const green = value => (process.env.NO_COLOR ? String(value) : `\u001b[32m${String(value)}\u001b[0m`);
const note = message => yellow(message);
const success = message => green(message);

export function missingPackages(vendorDir = VENDOR_DIR) {
  return REQUIRED_PACKAGES.filter(name => !fs.existsSync(path.join(vendorDir, 'node_modules', ...name.split('/'), 'package.json')));
}

function recentFailure() {
  try {
    const at = Number(fs.readFileSync(FAIL_MARKER, 'utf8'));
    return Number.isFinite(at) && Date.now() - at < RETRY_AFTER_MS;
  } catch {
    return false;
  }
}

function runNpmInstall() {
  return new Promise(resolve => {
    let output = '';
    let settled = false;
    let timer;
    const finish = result => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({ output, ...result });
    };
    let child;
    try {
      child = spawn(process.platform === 'win32' ? 'npm.cmd' : 'npm', [
        'install', '--omit=dev', '--ignore-scripts', '--legacy-peer-deps', '--no-audit', '--no-fund',
        '--no-package-lock', '--loglevel=error'
      ], { cwd: VENDOR_DIR, shell: process.platform === 'win32', stdio: ['ignore', 'pipe', 'pipe'] });
    } catch (error) {
      finish({ status: null, error });
      return;
    }
    child.stdout.on('data', chunk => { output += chunk; });
    child.stderr.on('data', chunk => { output += chunk; });
    child.once('error', error => finish({ status: null, error }));
    child.once('close', (status, signal) => finish({ status, signal }));
    timer = setTimeout(() => { try { child.kill(); } catch {} finish({ status: null, timedOut: true }); }, INSTALL_TIMEOUT_MS);
  });
}

// Selalu resolve (tidak pernah melempar): kegagalan hanya menghasilkan status + peringatan.
export async function ensureMornyeBaileys({ force = false } = {}) {
  if (process.env.XERYUU_SKIP_MORNYE_BAILEYS === '1') return { status: 'skipped' };
  if (!fs.existsSync(path.join(VENDOR_DIR, 'package.json'))) return { status: 'absent' };
  if (!missingPackages().length) return { status: 'ok' };
  if (!force && recentFailure()) return { status: 'skipped-recent-failure' };

  console.log(note('sedang menyiapkan baileys tambahan untuk bot, mohon tunggu ya....'));
  const result = await runNpmInstall();
  const stillMissing = missingPackages();
  if (result.status === 0 && !stillMissing.length) {
    try { fs.rmSync(FAIL_MARKER, { force: true }); } catch {}
    console.log(success('baileys tambahan untuk bot sudah siap.'));
    return { status: 'installed' };
  }

  try { fs.writeFileSync(FAIL_MARKER, String(Date.now())); } catch {}
  const reason = result.timedOut
    ? 'melewati batas waktu 5 menit'
    : result.error ? result.error.message
    : stillMissing.length ? `paket belum lengkap: ${stillMissing.join(', ')}`
    : `npm keluar dengan kode ${result.status ?? result.signal}`;
  console.warn(note(`Gagal menyiapkan baileys tambahan (${reason}). Bot tetap jalan: audiosticker memakai Baileys utama sebagai cadangan.`));
  const tail = String(result.output || '').trim().split('\n').slice(-4).join('\n');
  if (tail) console.warn(tail);
  console.warn(note('Coba lagi manual: node scripts/install-vendor-baileys.js (otomatis dicoba lagi setelah 6 jam).'));
  return { status: 'failed', reason };
}

const invokedDirectly = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invokedDirectly) {
  const outcome = await ensureMornyeBaileys({ force: true });
  const summary = `Hasil: ${outcome.status}${outcome.reason ? ` (${outcome.reason})` : ''}`;
  console.log(outcome.status === 'failed' ? note(summary) : success(summary));
  process.exitCode = outcome.status === 'failed' ? 1 : 0;
}
