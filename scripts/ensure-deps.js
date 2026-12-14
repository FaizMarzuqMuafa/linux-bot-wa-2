// Dijalankan otomatis sebelum `npm start` (prestart).
// Tugasnya: memastikan semua module wajib benar-benar terpasang dan BISA di-import,
// bukan sekadar foldernya ada di node_modules.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';
import { startInstallAnimation, stopInstallAnimation } from './install-notice.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const dependencies = Object.keys(pkg.dependencies ?? {});
const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';

const BAILEYS = '@whiskeysockets/baileys';

// Paket/fork Baileys yang sudah dilaporkan berisi kode berbahaya (kampanye PhantomSub dan sejenisnya):
// diam-diam membuat akun WhatsApp pemasang mengikuti channel milik pembuat paket.
// Bot tidak akan dijalankan bila salah satunya ada di package.json atau di node_modules.
const BLOCKED_PACKAGES = [
  '@exclipz/bails',
  '@xrelly-stack/bails',
  '@blckrose/baileys',
  '@otaxayuns/baileys',
  '@bil-rgb/baileys',
  'alipclutch-baileys',
  'alya-baileys',
  'lotusbail'
];
// Seluruh scope milik publisher yang sama dengan paket berbahaya di atas.
const BLOCKED_SCOPES = ['@exclipz'];

// Package lain yang wajib bisa dimuat. Gagal dimuat -> hanya peringatan, bot tetap jalan
// (fitur yang memakainya saja yang terpengaruh). Baileys sendiri bersifat fatal bila gagal.
const SMOKE_TEST_PACKAGES = ['@napi-rs/canvas', 'sharp', 'telegraf'];

const warn = message => console.warn(message);
const error = message => console.error(message);

function normalizeSpec(value) {
  let text = String(value || '').trim().replace(/^npm:/, '');
  const at = text.lastIndexOf('@');
  if (at > 0) text = text.slice(0, at);
  return text;
}

function findBlocked(value) {
  const name = normalizeSpec(value);
  if (BLOCKED_PACKAGES.includes(name)) return name;
  const scope = BLOCKED_SCOPES.find(item => name.startsWith(`${item}/`));
  return scope ? `${scope}/*` : null;
}

function assertManifestIsSafe() {
  const specs = { ...(pkg.dependencies ?? {}), ...(pkg.optionalDependencies ?? {}) };
  const found = [];
  for (const [name, spec] of Object.entries(specs)) {
    const hit = findBlocked(name) || findBlocked(spec);
    if (hit) found.push(`${name}: ${spec} (${hit})`);
  }
  if (!found.length) return;
  error('[XERYUU BAILEYS] package.json memakai paket yang sudah dilaporkan berbahaya:');
  for (const line of found) error(`  - ${line}`);
  error(`[XERYUU BAILEYS] Ganti dengan ${BAILEYS} resmi, lalu jalankan ulang bot.`);
  process.exit(1);
}

function readInstalledMetadata(name) {
  const file = path.join(root, 'node_modules', ...String(name).split('/'), 'package.json');
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; }
}

// Versi Baileys yang dipin di package.json, mis. "npm:@itsliaaa/baileys@0.3.18-final".
// Dulu ensure-deps hanya mengecek paketnya ADA di node_modules, bukan versinya. Akibatnya
// node_modules lama (mis. Baileys 0.5.x yang terpasang tidak sengaja) tidak pernah diganti
// walau package.json sudah menunjuk versi lain.
function pinnedBaileys() {
  const spec = String(pkg.dependencies?.[BAILEYS] ?? '').trim();
  const match = spec.match(/^npm:(.+)@(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)$/);
  return match ? { name: match[1], version: match[2] } : null;
}

// null = cocok (atau belum terpasang / tidak dipin, ditangani pengecekan lain).
function baileysVersionMismatch() {
  const pinned = pinnedBaileys();
  const installed = readInstalledMetadata(BAILEYS);
  if (!pinned || !installed) return null;
  if (installed.name === pinned.name && installed.version === pinned.version) return null;
  return {
    expected: `${pinned.name}@${pinned.version}`,
    actual: `${installed.name ?? '?'}@${installed.version ?? '?'}`
  };
}

function removeDirectory(directory) {
  try { fs.rmSync(directory, { recursive: true, force: true }); return true; } catch { return false; }
}

// Membuang sisa paket berbahaya yang sudah telanjur ada di node_modules.
function purgeBlockedInstalls() {
  const modules = path.join(root, 'node_modules');
  const purged = [];

  const alias = readInstalledMetadata(BAILEYS);
  if (alias?.name && findBlocked(alias.name)) {
    if (removeDirectory(path.join(modules, ...BAILEYS.split('/')))) purged.push(`${BAILEYS} (isinya ${alias.name})`);
  }
  for (const name of BLOCKED_PACKAGES) {
    const directory = path.join(modules, ...name.split('/'));
    if (fs.existsSync(directory) && removeDirectory(directory)) purged.push(name);
  }
  for (const scope of BLOCKED_SCOPES) {
    const directory = path.join(modules, scope);
    if (fs.existsSync(directory) && removeDirectory(directory)) purged.push(`${scope}/*`);
  }
  if (purged.length) warn(`[XERYUU BAILEYS] Paket berbahaya dibuang dari node_modules: ${purged.join(', ')}`);
  return purged.length > 0;
}

// Meng-import paket di proses terpisah, persis seperti yang dilakukan index.js.
// Ini menangkap kasus "folder ada tapi file utamanya tidak ada" (ERR_MODULE_NOT_FOUND)
// dan dependency turunan yang hilang. Proses terpisah dipakai agar cache Node tidak menipu
// pengecekan sesudah npm install.
function smokeImport(name) {
  const code = 'await import(process.argv[1]);';
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', code, name], {
    cwd: root,
    encoding: 'utf8',
    timeout: 60000,
    env: { ...process.env, XERYUU_SMOKE_TEST: '1' }
  });
  if (result.status === 0) return { ok: true };
  const output = `${result.stderr || ''}${result.stdout || ''}`.trim();
  const firstLines = output.split('\n').filter(Boolean).slice(0, 4).join('\n');
  return { ok: false, detail: firstLines || result.error?.message || `exit ${result.status ?? result.signal}` };
}

// Modul legacy memuat baileys lewat require(). Library berbasis ESM hanya bisa di-require pada
// Node.js 22.12+; di versi lebih lama hasilnya ERR_REQUIRE_ESM dan hampir semua command legacy gagal.
function smokeRequire(name) {
  const code = "const { createRequire } = await import('node:module'); createRequire(process.cwd() + '/package.json')(process.argv[1]);";
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', code, name], {
    cwd: root,
    encoding: 'utf8',
    timeout: 60000
  });
  if (result.status === 0) return { ok: true };
  const output = `${result.stderr || ''}${result.stdout || ''}`.trim();
  const firstLines = output.split('\n').filter(Boolean).slice(0, 4).join('\n');
  return { ok: false, detail: firstLines || result.error?.message || `exit ${result.status ?? result.signal}` };
}

function nodeSupportsRequireEsm() {
  const [major, minor] = process.versions.node.split('.').map(Number);
  return major > 22 || (major === 22 && minor >= 12);
}

function canvasAliasIsCurrent() {
  const alias = readInstalledMetadata('canvas');
  const direct = readInstalledMetadata('@napi-rs/canvas');
  return alias?.name === '@napi-rs/canvas'
    && alias?.version === '0.1.68'
    && direct?.name === '@napi-rs/canvas'
    && direct?.version === '0.1.68';
}

function isPackageInstalled(name) {
  return fs.existsSync(path.join(root, 'node_modules', ...String(name).split('/'), 'package.json'));
}

function unresolvedDependencies() {
  const missing = dependencies.filter(name => !isPackageInstalled(name));
  if (!canvasAliasIsCurrent() && !missing.includes('canvas')) {
    missing.push('canvas (wajib alias @napi-rs/canvas@0.1.68; hapus node_modules lama lalu instal ulang)');
  }
  return missing;
}

const featureDependencyPath = path.join(root, 'legacy', 'xeryuuFeatures', 'required-dependencies.json');
const featureDependencies = fs.existsSync(featureDependencyPath)
  ? JSON.parse(fs.readFileSync(featureDependencyPath, 'utf8'))
  : {};

function unresolvedFeatureDependencies() {
  return Object.entries(featureDependencies)
    .filter(([name]) => !isPackageInstalled(name))
    .map(([name, version]) => `${name}@${version}`);
}

function runNpmInstall(args) {
  return new Promise(resolve => {
    let stdout = '';
    let stderr = '';
    let settled = false;
    const finish = result => {
      if (settled) return;
      settled = true;
      resolve({ stdout, stderr, ...result });
    };

    let child;
    try {
      child = spawn(npmCommand, args, {
        cwd: root,
        shell: process.platform === 'win32',
        stdio: ['inherit', 'pipe', 'pipe'],
        env: {
          ...process.env,
          npm_config_legacy_peer_deps: 'true',
          npm_config_loglevel: 'error',
          npm_config_audit: 'false',
          npm_config_fund: 'false',
          XERYUU_SKIP_INSTALL_NOTICE: '1'
        }
      });
    } catch (spawnError) {
      finish({ error: spawnError, status: null });
      return;
    }

    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', chunk => { stdout += chunk; });
    child.stderr.on('data', chunk => { stderr += chunk; });
    child.once('error', spawnError => finish({ error: spawnError, status: null }));
    child.once('close', (status, signal) => finish({ status, signal }));
  });
}

function reportFailure(label, result) {
  const details = [result.stdout, result.stderr].filter(Boolean).join('\n').trim();
  if (details) error(details.slice(-12000));
  if (result.error) error(`[XERYUU DEPENDENCIES] Tidak dapat menjalankan npm: ${result.error.message}`);
  else error(`[XERYUU DEPENDENCIES] ${label} (exit ${result.status ?? result.signal ?? 'unknown'}).`);
  if (/\bgit\b/i.test(details) && /(ENOENT|not found|spawn|exit 128|could not)/i.test(details)) {
    error('[XERYUU DEPENDENCIES] Salah satu dependency diambil lewat Git, tetapi Git tidak tersedia di server. Aktifkan/instal Git di panel atau hubungi penyedia hosting.');
  }
}

async function installAll() {
  const result = await runNpmInstall(['install', '--legacy-peer-deps', '--no-audit', '--no-fund', '--foreground-scripts', '--loglevel=warn']);
  if (result.error || result.status !== 0) {
    reportFailure('Instalasi dependency utama gagal', result);
    return false;
  }
  return true;
}

async function installFeatureDependencies(list) {
  const result = await runNpmInstall(['install', '--no-save', '--no-package-lock', '--legacy-peer-deps', '--no-audit', '--no-fund', '--loglevel=warn', ...list]);
  if (result.error || result.status !== 0) {
    reportFailure('Instalasi module tambahan gagal', result);
    return false;
  }
  return true;
}

async function main() {
  assertManifestIsSafe();

  let needsInstall = purgeBlockedInstalls();

  const mismatch = baileysVersionMismatch();
  if (mismatch) {
    warn(`[XERYUU BAILEYS] Versi terpasang ${mismatch.actual} tidak sama dengan package.json (${mismatch.expected}). Paket dihapus lalu dipasang ulang.`);
    removeDirectory(path.join(root, 'node_modules', ...BAILEYS.split('/')));
    needsInstall = true;
  }

  let missing = unresolvedDependencies();
  if (missing.length) needsInstall = true;

  // Pengecekan inti: Baileys harus benar-benar bisa di-import.
  let baileysCheck = needsInstall ? { ok: false, detail: 'menunggu instalasi' } : smokeImport(BAILEYS);
  if (!baileysCheck.ok && !needsInstall) {
    warn(`[XERYUU BAILEYS] ${BAILEYS} terpasang tetapi tidak bisa dimuat:\n${baileysCheck.detail}`);
    removeDirectory(path.join(root, 'node_modules', ...BAILEYS.split('/')));
    needsInstall = true;
  }

  const missingFeatures = unresolvedFeatureDependencies();
  if (!needsInstall && !missingFeatures.length) {
    stopInstallAnimation(true);
    if (!verifyBaileysRequire()) { process.exitCode = 1; return; }
    reportSmokeTests();
    return;
  }

  await startInstallAnimation();

  if (needsInstall) {
    if (!(await installAll())) {
      stopInstallAnimation(false);
      process.exitCode = 1;
      return;
    }
    missing = unresolvedDependencies();
    if (missing.length) {
      error(`[XERYUU DEPENDENCIES] Module utama masih belum tersedia: ${missing.join(', ')}`);
      stopInstallAnimation(false);
      process.exitCode = 1;
      return;
    }
    const stillWrong = baileysVersionMismatch();
    if (stillWrong) {
      error(`[XERYUU BAILEYS] Setelah instal ulang, versi terpasang masih ${stillWrong.actual} (seharusnya ${stillWrong.expected}).`);
      error('[XERYUU BAILEYS] Cek apakah versi itu ada: npm ls @whiskeysockets/baileys');
      stopInstallAnimation(false);
      process.exitCode = 1;
      return;
    }
    baileysCheck = smokeImport(BAILEYS);
    if (!baileysCheck.ok) {
      error(`[XERYUU BAILEYS] ${BAILEYS} masih gagal dimuat setelah instal ulang:\n${baileysCheck.detail}`);
      error('[XERYUU BAILEYS] Hapus folder node_modules lalu jalankan ulang bot. Bila masih gagal, kirim pesan error di atas.');
      stopInstallAnimation(false);
      process.exitCode = 1;
      return;
    }
  }

  const stillMissingFeatures = unresolvedFeatureDependencies();
  if (stillMissingFeatures.length) {
    if (!(await installFeatureDependencies(stillMissingFeatures))) {
      stopInstallAnimation(false);
      process.exitCode = 1;
      return;
    }
    const leftover = unresolvedFeatureDependencies();
    if (leftover.length) {
      error(`[XERYUU DEPENDENCIES] Module tambahan masih belum tersedia: ${leftover.join(', ')}`);
      stopInstallAnimation(false);
      process.exitCode = 1;
      return;
    }
  }

  stopInstallAnimation(true);
  if (!verifyBaileysRequire()) { process.exitCode = 1; return; }
  reportSmokeTests();
}

function verifyBaileysRequire() {
  if (process.env.XERYUU_SKIP_REQUIRE_CHECK === '1') return true;
  const check = smokeRequire(BAILEYS);
  if (check.ok) return true;
  error(`[XERYUU BAILEYS] ${BAILEYS} bisa di-import tetapi gagal di-require() oleh modul legacy:\n${check.detail}`);
  if (!nodeSupportsRequireEsm()) {
    error(`[XERYUU BAILEYS] Node.js di server ${process.versions.node}. Library ini berbasis ESM dan butuh Node.js 22.12 atau lebih baru. Naikkan versi Node.js di panel lalu jalankan ulang bot.`);
  } else {
    error('[XERYUU BAILEYS] Node.js sudah memadai, jadi paketnya sendiri tidak menyediakan jalur require(). Coba versi library lain.');
  }
  error('[XERYUU BAILEYS] Untuk melewati pengecekan ini (tidak disarankan), set XERYUU_SKIP_REQUIRE_CHECK=1.');
  return false;
}

function reportSmokeTests() {
  for (const name of SMOKE_TEST_PACKAGES) {
    if (!isPackageInstalled(name)) continue;
    const check = smokeImport(name);
    if (!check.ok) warn(`[XERYUU DEPENDENCIES] ${name} terpasang tetapi gagal dimuat; fitur terkait bisa error.\n${check.detail}`);
  }
}

// Baileys sc_mornye (vendor/cantarelllaa) hanya dipakai audiosticker. Dipasang SETELAH instalasi utama
// berhasil dan sepenuhnya non-fatal: gagal pasang hanya memunculkan peringatan, bot tetap start.
async function ensureOptionalMornyeBaileys() {
  // Baileys utama sudah cantarelllaa (file:./vendor/cantarelllaa); tidak perlu salinan terpisah.
  if (/cantarelllaa/i.test(String(pkg.dependencies?.[BAILEYS] ?? ''))) return;
  try {
    const { ensureMornyeBaileys } = await import('./install-vendor-baileys.js');
    await ensureMornyeBaileys();
  } catch (failure) {
    warn(process.env.NO_COLOR
      ? `Penyiapan baileys tambahan dilewati: ${failure?.message ?? failure}`
      : `\u001b[33mPenyiapan baileys tambahan dilewati: ${failure?.message ?? failure}\u001b[0m`);
  }
}

main()
  .then(() => (process.exitCode ? undefined : ensureOptionalMornyeBaileys()))
  .catch(failure => {
    error(`[XERYUU DEPENDENCIES] ${failure?.stack ?? failure}`);
    stopInstallAnimation(false);
    process.exitCode = 1;
  });
