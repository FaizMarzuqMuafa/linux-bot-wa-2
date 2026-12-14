import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = process.argv[2];
const checkOnly = arg === '--check';
const keyPath = checkOnly ? '' : (arg || process.env.XERYUU_RELEASE_PRIVATE_KEY);
if (!checkOnly && !keyPath) {
  console.error('Tanda tangan rilis : node scripts/sign-release.js /path/aman/Xeryuu-MD-V18-release-private.pem');
  console.error('Cek tanpa kunci    : node scripts/sign-release.js --check');
  process.exit(2);
}

// Kunci publik tertanam di bootstrap DAN guard; keduanya harus identik.
function readEmbeddedPublicKey(relativeFile) {
  const source = fs.readFileSync(path.join(root, relativeFile), 'utf8');
  const line = source.split(/\r?\n/).find(item => item.startsWith('const PUBLIC_KEY_PEM = '));
  if (!line) {
    console.error(`Public key tidak ditemukan di ${relativeFile}.`);
    process.exit(1);
  }
  try {
    const literal = line.slice('const PUBLIC_KEY_PEM = '.length).replace(/;\s*$/, '');
    return crypto.createPublicKey(JSON.parse(literal));
  } catch {
    console.error(`Public key pada ${relativeFile} tidak valid.`);
    process.exit(1);
  }
}
const spki = key => key.export({ type: 'spki', format: 'der' });
const embeddedPublicKey = readEmbeddedPublicKey('integrity-bootstrap.js');
const guardPublicKey = readEmbeddedPublicKey('library/integrity-guard.js');
if (!spki(embeddedPublicKey).equals(spki(guardPublicKey))) {
  console.error('Public key di integrity-bootstrap.js dan library/integrity-guard.js berbeda. Samakan keduanya dulu.');
  process.exit(1);
}

let privateKey = null;
if (!checkOnly) {
  try {
    privateKey = crypto.createPrivateKey(fs.readFileSync(path.resolve(keyPath)));
  } catch {
    console.error('Private key tidak dapat dibaca atau format PEM tidak valid.');
    process.exit(1);
  }
  if (privateKey.asymmetricKeyType !== 'ed25519') {
    console.error('Kunci rilis harus menggunakan Ed25519.');
    process.exit(1);
  }
  if (!spki(crypto.createPublicKey(privateKey)).equals(spki(embeddedPublicKey))) {
    console.error('Private key tidak cocok dengan public key di integrity-bootstrap.js/integrity-guard.js. Manifest tidak diubah.');
    process.exit(1);
  }
}

const protectedFiles = [
  'integrity-bootstrap.js', 'integrity-monitor.js', 'package.json', 'index.js', 'authen.js',
  'library/integrity-monitor-core.js', 'library/integrity-notification.js', 'library/integrity-guard.js',
  'library/commandPluginRuntime.js', 'library/legacyPluginCompat.js',
  'library/xeryuuPluginRuntime.js', 'library/pluginLoader.js', 'plugins/xeryuu-command-engine.js',
  'source/database.js', 'source/message.js', 'source/upsertPolicy.js',
  'library/store.js', 'library/purchasePayment.js', 'library/deposit.js',
  'library/globalDatabase.js', 'library/sewa.js', 'library/jadibot.js', 'library/convertPulsa.js',
  'scripts/sign-release.js',

  'legacy/lib/aiart.js',
  'legacy/lib/ui/MessageBuilder.js',
  'legacy/lib/uploadImage.js',
  'legacy/plugins/group/GroupMenuam.js',
  'legacy/plugins/tools/crm2.js',
  'legacy/plugins/tools/sprem.js',
  'legacy/plugins/tools/toolsFotolive.js',
  'legacy/plugins/tools/toolsReadviewonce.js',
  'legacy/plugins/tools/toptv.js',
  'legacy/plugins/tools/tth.js',
  'legacy/plugins/tools/ttnotif.js',
  'legacy/xeryuu/lib/compat.js',
  'legacy/xeryuu/plugins/channel/upch.js',
  'legacy/xeryuu/xeryuuAi/lib/jadibot.js',
  'legacy/xeryuu/xeryuuAi/lib/print.js',
  'legacy/xeryuu/xeryuuAi/lib/simple.js',
  'legacy/xeryuu/xeryuuAi/lib/store.js',
  'legacy/xeryuu/xeryuuAi/lib/ui/MessageBuilder.js',
  'legacy/xeryuu/xeryuuAi/plugins/group/GroupMenuam.js',
  'legacy/xeryuu/xeryuuAi/plugins/group/autosholat.js',
  'legacy/xeryuu/xeryuuAi/plugins/group/groupSider.js',
  'legacy/xeryuu/xeryuuAi/plugins/group/groupUpswgc.js',
  'legacy/xeryuu/xeryuuAi/plugins/owner/dmsg.js',
  'legacy/xeryuu/xeryuuAi/plugins/owner/isbot.js',
  'legacy/xeryuu/xeryuuAi/plugins/owner/ownerFakemsg.js',
  'legacy/xeryuu/xeryuuAi/plugins/owner/ownerSwgc.js',
  'legacy/xeryuu/xeryuuAi/plugins/owner/runcrm.js',
  'legacy/xeryuu/xeryuuAi/plugins/tools/crm2.js',
  'legacy/xeryuu/xeryuuAi/plugins/tools/toptv.js',
  'legacy/xeryuu/xeryuuAi/plugins/tools/tth.js',
  'legacy/xeryuu/xeryuuAi/plugins/tools/ttnotif.js',
  'legacy/xeryuu/xeryuuModules/src/lib/baileys.js',
  'legacy/xeryuu/zerotwo/lib/wraperSend/a2uiSend.js',
  'legacy/xeryuu/zerotwo/lib/wraperSend/buttonsSend.js',
  'legacy/xeryuu/zerotwo/lib/wraperSend/richSend.js',
  'legacy/xeryuu/zerotwo/plugins/maker/fakecall.js',
  'legacy/xeryuuFeatures/lib/baileys.js',
  'library/XeryuuV18.js',
  'library/antidelete.js',
  'library/antikudeta.js',
  'library/baileysLidDecryptPatch.js',
  'library/function.js',
  'library/githubUpdateDeveloper.js',
  'library/richhtml.js',
  'scripts/check-node.js',
  'scripts/ensure-deps.js',

  'plugins/misc/me.js',
  'plugins/misc/stfjawa.js',
  'plugins/misc/sertifikatjawa.js',
  'plugins/quotes/createquote.js',
  'plugins/quotes/quoteimg.js',
  'plugins/cewerandom/wantedganteng.js',
  'plugins/image/wanted.js',
  'telegram.js',
  'library/antibot.js',
  'library/convertPulsaCard.js'
];

const sha256File = fullPath => crypto.createHash('sha256').update(fs.readFileSync(fullPath)).digest('hex');
const databaseDir = path.join(root, 'library', 'database');
const manifestPath = path.join(databaseDir, 'release-manifest.json');
const signaturePath = path.join(databaseDir, 'release-manifest.sig');

if (checkOnly) {
  let manifestFiles = {};
  try { manifestFiles = JSON.parse(fs.readFileSync(manifestPath, 'utf8')).files || {}; } catch { /* manifest belum ada */ }
  const problems = [];
  for (const relative of protectedFiles) {
    const fullPath = path.join(root, relative);
    if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) { problems.push(`HILANG   ${relative}`); continue; }
    if (!manifestFiles[relative]) problems.push(`BARU     ${relative}`);
    else if (sha256File(fullPath) !== manifestFiles[relative]) problems.push(`BERUBAH  ${relative}`);
  }
  if (problems.length) {
    console.log(`${problems.length} file belum cocok dengan manifest (perlu tanda tangan ulang):`);
    for (const item of problems) console.log(` - ${item}`);
    process.exit(1);
  }
  console.log(`Semua ${protectedFiles.length} file cocok dengan manifest.`);
  process.exit(0);
}

const files = {};
for (const relative of protectedFiles) {
  const fullPath = path.join(root, relative);
  if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
    console.error(`File proteksi tidak ditemukan: ${relative}`);
    process.exit(1);
  }
  files[relative] = sha256File(fullPath);
}

const manifest = { version: 'Xeryuu-MD V18', algorithm: 'Ed25519 + SHA-256', files };
const bytes = Buffer.from(JSON.stringify(manifest, null, 2) + '\n');
const signatureBytes = crypto.sign(null, bytes, privateKey);
if (!crypto.verify(null, bytes, embeddedPublicKey, signatureBytes)) {
  console.error('Self-check tanda tangan gagal. Manifest tidak diubah.');
  process.exit(1);
}

fs.mkdirSync(databaseDir, { recursive: true });
const nonce = `${process.pid}-${Date.now()}`;
const manifestTemp = `${manifestPath}.${nonce}.tmp`;
const signatureTemp = `${signaturePath}.${nonce}.tmp`;
try {
  fs.writeFileSync(manifestTemp, bytes, { mode: 0o644 });
  fs.writeFileSync(signatureTemp, signatureBytes.toString('base64') + '\n', { mode: 0o644 });
  fs.renameSync(manifestTemp, manifestPath);
  fs.renameSync(signatureTemp, signaturePath);
} catch (error) {
  for (const temporary of [manifestTemp, signatureTemp]) {
    try { fs.unlinkSync(temporary); } catch {}
  }
  console.error('Gagal menyimpan manifest/signature:', error?.message || error);
  process.exit(1);
}
console.log(`Manifest V18 ditandatangani: ${Object.keys(files).length} file terdaftar (semua diverifikasi saat start).`);
console.log('Public/private key cocok dan self-check Ed25519 berhasil.');
console.log('Jangan sertakan private key ke ZIP distribusi.');
