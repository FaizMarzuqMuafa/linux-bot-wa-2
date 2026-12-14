// Pemuat baileys sc_mornye (vendor/cantarelllaa) — dipakai HANYA oleh fitur audiosticker.
//
// Aturan yang dijaga di sini supaya fitur lain tidak terganggu:
//  1) Hanya sub-modul `lib/Utils/messages`, `lib/Utils/messages-media`, dan `WAProto` yang dimuat,
//     BUKAN `lib/index.js`. Entry utama paket itu mencetak banner, memanggil
//     process.removeAllListeners('warning'), dan membawa kode socket (termasuk auto-follow channel).
//     Tak satu pun dari itu ikut termuat.
//  2) WAProto menaruh semua tipe protobuf di registri global instance protobufjs-nya
//     (protobuf.roots.default) dan merujuk tipe lewat `$root.proto.*`. Kalau cantarelllaa berbagi
//     instance protobufjs dengan Baileys utama, proto yang dimuat belakangan menimpa yang lain dan
//     seluruh proses ikut memakai definisi yang salah. Karena itu paket hanya dimuat bila
//     protobufjs-nya terpasang DI DALAM vendor/cantarelllaa/node_modules (instance terpisah).
//  3) Bila apa pun gagal (belum terpasang, Node terlalu lama untuk require() ESM, dll.), loader
//     mengembalikan null + alasan, dan audiosticker memakai Baileys utama sebagai cadangan.
//     Loader tidak pernah melempar error.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const VENDOR_DIR = path.join(ROOT, 'vendor', 'cantarelllaa');

let cached = null;

// Baileys utama sekarang adalah cantarelllaa itu sendiri (package.json -> file:./vendor/cantarelllaa),
// jadi salinan terisolasi tidak diperlukan: audiosticker langsung memakai Baileys utama.
function mainIsCantarella() {
  try {
    const spec = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).dependencies?.['@whiskeysockets/baileys'];
    return /cantarelllaa/i.test(String(spec || ''));
  } catch {
    return false;
  }
}

function attemptLoad() {
  if (mainIsCantarella()) return { api: null, reason: 'Baileys utama sudah cantarelllaa', silent: true };
  if (process.env.XERYUU_SKIP_MORNYE_BAILEYS === '1') {
    return { api: null, reason: 'dimatikan lewat XERYUU_SKIP_MORNYE_BAILEYS=1' };
  }
  const manifest = path.join(VENDOR_DIR, 'package.json');
  if (!fs.existsSync(manifest)) return { api: null, reason: 'folder vendor/cantarelllaa tidak ada' };
  if (!fs.existsSync(path.join(VENDOR_DIR, 'node_modules', 'protobufjs', 'package.json'))) {
    return { api: null, reason: 'dependensi belum terpasang (jalankan: node scripts/install-vendor-baileys.js)' };
  }

  try {
    const req = createRequire(manifest);
    // Pagar isolasi: protobufjs yang dipakai WAProto harus salinan milik vendor sendiri.
    const protobufPath = req.resolve('protobufjs/minimal.js');
    if (!protobufPath.startsWith(VENDOR_DIR + path.sep)) {
      return { api: null, reason: `protobufjs dipakai bersama (${protobufPath}); pemuatan ditolak agar proto Baileys utama aman` };
    }

    const messages = req('./lib/Utils/messages.js');
    const media = req('./lib/Utils/messages-media.js');
    const waProto = req('./WAProto');
    const proto = waProto?.proto || waProto?.default?.proto;
    const meta = JSON.parse(fs.readFileSync(manifest, 'utf8'));

    for (const [name, value] of Object.entries({
      proto,
      prepareWAMessageMedia: messages.prepareWAMessageMedia,
      downloadMediaMessage: messages.downloadMediaMessage,
      downloadContentFromMessage: media.downloadContentFromMessage
    })) {
      if (!value) return { api: null, reason: `ekspor ${name} tidak ditemukan di cantarelllaa` };
    }

    return {
      api: {
        name: 'cantarelllaa',
        version: meta.version,
        proto,
        prepareWAMessageMedia: messages.prepareWAMessageMedia,
        downloadMediaMessage: messages.downloadMediaMessage,
        downloadContentFromMessage: media.downloadContentFromMessage
      },
      reason: null
    };
  } catch (error) {
    const hint = error?.code === 'ERR_REQUIRE_ESM'
      ? ' (butuh Node.js 22.12+ agar require() bisa memuat ESM)'
      : '';
    return { api: null, reason: `${error?.code ? `${error.code}: ` : ''}${error?.message || error}${hint}` };
  }
}

// Mengembalikan { api, reason }. api = null bila cantarelllaa tidak bisa dipakai.
export function loadMornyeBaileys() {
  if (!cached) {
    cached = attemptLoad();
    if (!cached.api && !cached.silent) {
      const line = `Baileys tambahan tidak dipakai: ${cached.reason}. Memakai Baileys utama sebagai cadangan.`;
      console.warn(process.env.NO_COLOR ? line : `\u001b[33m${line}\u001b[0m`);
    }
  }
  return cached;
}

// Hanya untuk pengujian.
export function __setMornyeBaileysForTest(value) {
  cached = value === null ? null : { api: value, reason: null };
}

export default { loadMornyeBaileys, VENDOR_DIR };
