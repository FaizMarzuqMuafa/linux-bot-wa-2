import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

// Hanya dipakai bila private key rilis HILANG / ingin diganti.
// Membuat pasangan kunci Ed25519 baru, menulis private key ke path yang diberikan (di LUAR folder bot),
// lalu mengganti PUBLIC_KEY_PEM di integrity-bootstrap.js dan library/integrity-guard.js.
// Setelah itu WAJIB jalankan: node scripts/sign-release.js <private-key.pem>
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const target = process.argv[2];
if (!target) {
  console.error('Gunakan: node scripts/rotate-release-key.js /path/aman/Xeryuu-MD-V18-release-private.pem');
  process.exit(2);
}
const keyFile = path.resolve(target);
if (keyFile.startsWith(root + path.sep)) {
  console.error('Simpan private key DI LUAR folder bot supaya tidak ikut ter-zip/ter-upload.');
  process.exit(1);
}
if (fs.existsSync(keyFile)) {
  console.error(`File sudah ada: ${keyFile}. Pilih nama lain agar private key lama tidak tertimpa.`);
  process.exit(1);
}

const { privateKey, publicKey } = crypto.generateKeyPairSync('ed25519');
const publicPem = publicKey.export({ type: 'spki', format: 'pem' });
const literal = `const PUBLIC_KEY_PEM = ${JSON.stringify(publicPem)};`;

const targets = ['integrity-bootstrap.js', 'library/integrity-guard.js'].map(file => path.join(root, file));
const updates = [];
for (const file of targets) {
  const source = fs.readFileSync(file, 'utf8');
  if (!/^const PUBLIC_KEY_PEM = .*$/m.test(source)) {
    console.error(`Baris PUBLIC_KEY_PEM tidak ditemukan di ${path.relative(root, file)}. Tidak ada yang diubah.`);
    process.exit(1);
  }
  updates.push([file, source.replace(/^const PUBLIC_KEY_PEM = .*$/m, () => literal)]);
}

fs.mkdirSync(path.dirname(keyFile), { recursive: true });
fs.writeFileSync(keyFile, privateKey.export({ type: 'pkcs8', format: 'pem' }), { mode: 0o600 });
for (const [file, content] of updates) fs.writeFileSync(file, content);

console.log(`Private key baru : ${keyFile} (izin 600, cadangkan di tempat aman)`);
console.log('Public key baru   : ditulis ke integrity-bootstrap.js dan library/integrity-guard.js');
console.log(`Langkah berikut   : node scripts/sign-release.js ${keyFile}`);
