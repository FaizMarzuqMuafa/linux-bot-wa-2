import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));

const COLOR_ENABLED = !process.env.NO_COLOR;
const color = (value, code) => COLOR_ENABLED ? `\u001b[${code}m${value}\u001b[0m` : String(value);
const COLORS = { red: '31;1', green: '32;1', yellow: '33;1', cyan: '36;1', blue: '34;1', magenta: '35;1', gray: '90' };
const renderPrompt = (prompt, fallbackColor) => /\u001b\[[0-9;]*m/.test(String(prompt)) ? String(prompt) : color(prompt, fallbackColor);
const PUBLIC_KEY_PEM = "-----BEGIN PUBLIC KEY-----\nMCowBQYDK2VwAyEAxVnCm0PmwZk9vZrWU6MSLUvlgxqtqFBDBuSHEo8SoSE=\n-----END PUBLIC KEY-----\n";
const fail = message => { console.error(color(`[SECURITY] ${message}`, COLORS.red)); process.exit(78); };

// Env flag warisan dari shell/parent tidak dipercaya; hanya nilai yang diset ulang setelah verifikasi yang berlaku.
for (const name of [
  'XERYUU_BOOTSTRAP_VERIFIED', 'XERYUU_INTEGRITY_CHILD', 'XERYUU_DEVELOPER_MODE',
  'XERYUU_DEVELOPER_INDEX_OVERRIDE', 'XERYUU_INDEX_BASELINE_HASH'
]) delete process.env[name];

const SHA256_HEX = /^[a-f0-9]{64}$/;
const BASELINE_KEY = Symbol.for('xeryuu.integrity.verified-baseline');
const MANIFEST_RELATIVE = 'library/database/release-manifest.json';
const SIGNATURE_RELATIVE = 'library/database/release-manifest.sig';
const REQUIRED_PROTECTED_FILES = Object.freeze([
  'integrity-bootstrap.js',
  'integrity-monitor.js',
  'package.json',
  'index.js',
  'plugins/xeryuu-command-engine.js',
  'library/integrity-monitor-core.js',
  'library/integrity-notification.js',
  'library/integrity-guard.js'
]);

// Mode non-developer: SEMUA file di manifest wajib cocok (bukan hanya index.js dan command engine).
function selectIntegrityBaseline(manifestFiles, developerMode = false) {
  if (developerMode) return {};
  const files = manifestFiles && typeof manifestFiles === 'object' ? manifestFiles : {};
  const selected = {};
  for (const [relativePath, value] of Object.entries(files)) {
    const expectedHash = String(value || '').toLowerCase();
    if (!SHA256_HEX.test(expectedHash)) {
      throw new Error(`Manifest tidak memiliki hash SHA-256 valid untuk ${relativePath}.`);
    }
    selected[relativePath] = expectedHash;
  }
  for (const required of REQUIRED_PROTECTED_FILES) {
    if (!selected[required]) throw new Error(`Manifest tidak mencantumkan file wajib: ${required}.`);
  }
  return selected;
}

function resolveInsideRoot(relativePath) {
  const fullPath = path.resolve(ROOT, relativePath);
  if (!fullPath.startsWith(ROOT + path.sep)) return null;
  try {
    const realRoot = fs.realpathSync(ROOT);
    const realFile = fs.realpathSync(fullPath);
    if (!realFile.startsWith(realRoot + path.sep)) return null;
  } catch { /* file hilang: ditangani pemanggil lewat readFileSync */ }
  return fullPath;
}

function readIndexPasswordConstant(name) {
  let source;
  try { source = fs.readFileSync(path.join(ROOT, 'index.js'), 'utf8'); }
  catch { fail('index.js tidak dapat dibaca untuk verifikasi password.'); }
  const pattern = new RegExp('^\\s*const\\s+' + name + '\\s*=\\s*("(?:\\\\.|[^"\\\\])*")\\s*;?\\s*$', 'm');
  const match = source.match(pattern);
  if (!match) return '';
  try { return JSON.parse(match[1]); } catch { return ''; }
}

const BOT_PASSWORD = readIndexPasswordConstant('BOT_PASSWORD');
const DEVELOPER_PASSWORD = readIndexPasswordConstant('DEVELOPER_PASSWORD');
function constantTimeTextEqual(candidate, expected) {
  const a = Buffer.from(String(candidate));
  const b = Buffer.from(String(expected));
  return a.length > 0 && a.length === b.length && crypto.timingSafeEqual(a, b);
}
function verifyDeveloperPassword(candidate) {
  if (!DEVELOPER_PASSWORD || DEVELOPER_PASSWORD === '' || DEVELOPER_PASSWORD.length < 12) return false;
  if (!BOT_PASSWORD || BOT_PASSWORD === DEVELOPER_PASSWORD) return false;
  return constantTimeTextEqual(candidate, DEVELOPER_PASSWORD);
}

function writeAndFlush(stream, value) {
  return new Promise(resolve => {
    try {
      stream.write(String(value), () => resolve());
    } catch {
      resolve();
    }
  });
}

async function askLine(prompt, colorCode = COLORS.cyan) {
  if (!process.stdin.readable || process.stdin.destroyed) return '';
  const rendered = renderPrompt(prompt, colorCode);
  const display = rendered.endsWith('\n') ? rendered : `${rendered}\n`;

  const rl = readline.createInterface({ input: process.stdin, terminal: false, crlfDelay: Infinity });
  const answer = new Promise(resolve => {
    let settled = false;
    const finish = value => {
      if (settled) return;
      settled = true;
      rl.removeListener('line', onLine);
      rl.removeListener('close', onClose);
      try { rl.close(); } catch {}
      resolve(String(value ?? ''));
    };
    const onLine = line => finish(line);
    const onClose = () => finish('');
    rl.once('line', onLine);
    rl.once('close', onClose);
  });
  process.stdin.resume();

  try { process.stdout.write(display); } catch {}
  const value = await answer;
  await writeAndFlush(process.stdout, '\n');
  return value;
}
async function askChoice(prompt) {
  if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== 'function') {
    return await askLine(prompt, COLORS.cyan);
  }
  readline.emitKeypressEvents(process.stdin);
  process.stdin.setRawMode(true);
  process.stdin.resume();
  return await new Promise(resolve => {
    let input = '';
    let done = false;
    const finish = value => {
      if (done) return;
      done = true;
      try { process.stdin.setRawMode(false); } catch {}
      process.stdin.removeListener('keypress', onKeypress);
      process.stdout.write('\n');
      resolve(value);
    };
    const onKeypress = (char, key = {}) => {
      if (key.name === 'return' || key.name === 'enter') return finish(input);
      if (key.ctrl && key.name === 'c') {
        finish('');
        process.exit(130);
      }
      if (key.name === 'backspace' || key.name === 'delete') {
        if (input.length) { input = input.slice(0, -1); process.stdout.write('\b \b'); }
        return;
      }
      if (char && !key.ctrl && !key.meta && char.length) {
        input += char;
        process.stdout.write(color(char, COLORS.yellow));
      }
    };
    process.stdin.on('keypress', onKeypress);
    void writeAndFlush(process.stdout, renderPrompt(prompt, COLORS.cyan));
  });
}

async function askHidden(prompt) {

  if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== 'function') {
    return await askLine(prompt, COLORS.yellow);
  }
  readline.emitKeypressEvents(process.stdin);
  process.stdin.setRawMode(true);
  process.stdin.resume();
  return await new Promise(resolve => {
    let input = '';
    let done = false;
    const finish = value => {
      if (done) return;
      done = true;
      try { process.stdin.setRawMode(false); } catch {}
      process.stdin.removeListener('keypress', onKeypress);
      process.stdout.write('\n');
      resolve(value);
    };
    const onKeypress = (char, key = {}) => {
      if (key.name === 'return' || key.name === 'enter') return finish(input);
      if (key.ctrl && key.name === 'c') return finish(null);
      if (key.name === 'backspace' || key.name === 'delete') {
        if (input.length) { input = input.slice(0, -1); process.stdout.write('\b \b'); }
        return;
      }
      if (char && !key.ctrl && !key.meta && char.length) {
        input += char;
        process.stdout.write(color('*', COLORS.green));
      }
    };
    process.stdin.on('keypress', onKeypress);
    void writeAndFlush(process.stdout, renderPrompt(prompt, COLORS.yellow));
  });
}

async function authenticateDeveloper() {

  delete process.env.XERYUU_DEVELOPER_MODE;
  delete process.env.XERYUU_DEVELOPER_INDEX_OVERRIDE;
  delete process.env.XERYUU_INDEX_BASELINE_HASH;
  if (process.argv.includes('--verify-only')) return false;

  const answerPrompt = color('\n[ XERYUU • DEVELOPER CHECK ]\n', COLORS.cyan) + color('Apakah kamu developer? [y/N]: ', COLORS.green);
  const answer = String(await askChoice(answerPrompt)).trim().toLowerCase();
  const isDeveloper = ['y', 'ya', 'yes'].includes(answer);

  if (isDeveloper) {
    const passwordPrompt = color('\n[ XERYUU • DEVELOPER PASSWORD ]\n', COLORS.cyan) + color('Password (input disembunyikan): ', COLORS.yellow);
    const password = await askHidden(passwordPrompt);
    if (!password || !verifyDeveloperPassword(password)) {
      fail('Verifikasi developer gagal. Periksa password dan coba kembali.');
    }
  }

  if (isDeveloper) {
    process.env.XERYUU_DEVELOPER_MODE = '1';
  }
  return isDeveloper;
}
function verifyRelease({ developerMode = false } = {}) {
  const manifestPath = path.join(ROOT, 'library', 'database', 'release-manifest.json');
  const signaturePath = path.join(ROOT, 'library', 'database', 'release-manifest.sig');
  if (!fs.existsSync(manifestPath) || !fs.existsSync(signaturePath)) fail('Manifest atau tanda tangan rilis hilang. Bot tidak dijalankan.');
  const bytes = fs.readFileSync(manifestPath);
  const signatureRaw = fs.readFileSync(signaturePath);
  const signatureText = signatureRaw.toString('utf8').trim();
  let signature;
  try { signature = Buffer.from(signatureText, 'base64'); } catch { fail('Tanda tangan rilis tidak valid.'); }
  let verified = false;
  try { verified = crypto.verify(null, bytes, crypto.createPublicKey(PUBLIC_KEY_PEM), signature); } catch { verified = false; }
  if (!verified) fail('Tanda tangan manifest tidak cocok. Jangan mengganti manifest atau file bootstrap.');
  let manifest;
  try { manifest = JSON.parse(bytes.toString('utf8')); } catch { fail('Manifest bukan JSON yang valid.'); }
  if (!manifest || manifest.algorithm !== 'Ed25519 + SHA-256' || !manifest.files || typeof manifest.files !== 'object') fail('Format manifest tidak didukung.');
  let protectedFiles;
  try {
    protectedFiles = selectIntegrityBaseline(manifest.files, developerMode);
  } catch (error) {
    fail(error?.message || 'Daftar file yang wajib diperiksa tidak valid.');
  }

  const findings = [];
  for (const [relative, expected] of Object.entries(protectedFiles)) {
    const fullPath = resolveInsideRoot(relative);
    if (!fullPath) {
      findings.push(`${relative}: path tidak valid`);
      continue;
    }
    let actual;
    try { actual = crypto.createHash('sha256').update(fs.readFileSync(fullPath)).digest('hex'); }
    catch { findings.push(`${relative}: file hilang/tidak dapat dibaca`); continue; }
    if (actual !== expected) findings.push(`${relative}: hash berubah`);
  }
  if (findings.length) {
    const shown = findings.slice(0, 15);
    const more = findings.length > shown.length ? `\n- ...dan ${findings.length - shown.length} file lain` : '';
    fail(`Verifikasi file gagal (${findings.length} file):\n- ${shown.join('\n- ')}${more}\nJika perubahan ini sah, tanda tangani ulang rilis: node scripts/sign-release.js <private-key.pem>`);
  }

  // Baseline hasil verifikasi dibagikan ke monitor lewat memori proses (bukan dibaca ulang dari disk).
  const sha = buffer => crypto.createHash('sha256').update(buffer).digest('hex');
  const files = { ...protectedFiles, [MANIFEST_RELATIVE]: sha(bytes), [SIGNATURE_RELATIVE]: sha(signatureRaw) };
  return { manifest, files: Object.freeze(files) };
}

const verificationOnly = process.argv.includes('--verify-only');
if (verificationOnly) {
  const { files } = verifyRelease({ developerMode: false });
  console.log(color(`[SECURITY] Rilis valid: ${Object.keys(files).length} file (termasuk manifest dan tanda tangan) cocok dengan manifest bertanda tangan.`, COLORS.green));
  process.exit(0);
}

const developerMode = await authenticateDeveloper();

// Verifikasi penuh dilakukan SEBELUM kode lain (patch Baileys, monitor, index.js) dimuat.
const verifiedRelease = developerMode ? null : verifyRelease({ developerMode: false });

process.env.XERYUU_BOOTSTRAP_VERIFIED = '1';
process.env.XERYUU_DEVELOPER_MODE = developerMode ? '1' : '0';

async function prepareBaileysCompatibilityBeforeSocketImport() {
  try {
    const { applyBaileysLidDecryptPatch } = await import('./library/baileysLidDecryptPatch.js');
    const result = await applyBaileysLidDecryptPatch();
    const pinStatus = String(result?.pin?.status || 'unknown');
    const pinReady = ['patched', 'already-patched', 'already-supported'].includes(pinStatus);
    process.env.XERYUU_PIN_MESSAGE_UNAVAILABLE = pinReady ? '0' : '1';
    const pinDetail = pinReady
      ? `PIN generator: ${pinStatus} (${result?.pinCount || 0}).`
      : `PIN generator belum siap (${pinStatus}): ${result?.pin?.reason || result?.reason || 'source Baileys tidak cocok'}.`;
    const decryptDetail = `PN/LID: ${result?.baileys?.status || 'unknown'}; Signal: ${result?.signal?.status || 'unknown'}.`;
    if (pinReady) {
      console.log(`[BAILEYS PATCH] Kompatibilitas disiapkan sebelum socket dimuat. ${pinDetail} ${decryptDetail}`);
    } else {
      console.error(`[BAILEYS PATCH] ${pinDetail} ${decryptDetail} Fitur pin/unpin akan ditolak dengan pesan diagnostik, bukan memanggil jalur media.`);
    }
  } catch (error) {
    process.env.XERYUU_PIN_MESSAGE_UNAVAILABLE = '1';
    console.error('[BAILEYS PATCH] Gagal menyiapkan kompatibilitas sebelum socket dimuat:', error?.stack || error);
  }
}

await prepareBaileysCompatibilityBeforeSocketImport();

if (developerMode) {

  process.env.XERYUU_INTEGRITY_CHILD = '1';
  Object.defineProperty(globalThis, Symbol.for('xeryuu.integrity.developer-session'), {
    value: true,
    enumerable: false,
    writable: false,
    configurable: false
  });
  console.log(color('[DEVELOPER] Autentikasi berhasil. Memulai bot tanpa integrity monitor.', COLORS.green));
  await import('./index.js');
} else {
  Object.defineProperty(globalThis, BASELINE_KEY, {
    value: Object.freeze({ files: verifiedRelease.files }),
    enumerable: false,
    writable: false,
    configurable: false
  });
  await import('./integrity-monitor.js');
}
