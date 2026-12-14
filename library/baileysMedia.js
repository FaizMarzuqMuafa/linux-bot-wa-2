// Baileys khusus untuk mengunduh + mendekripsi media di .rvo dan .s (sticker), plus semua command yang
// mengunduh media lewat conn.downloadAndSaveMediaMessage / m.download / m.quoted.download.
//
// Yang diatur di sini hanya bagian UNDUH + DEKRIPSI (butuh mediaKey + url/directPath, tidak butuh koneksi).
// Soket yang menerima pesan tetap Baileys utama; penyimpanan media sekali-lihat saat pesan masuk ditangani
// legacy/plugins/tools/toolsReadviewonce.js.
//
// Urutan Baileys yang dipakai diatur lewat env XERYUU_MEDIA_BAILEYS (pisahkan dengan koma), default "auto":
//   auto                 = main, lalu vendor (cadangan)
//   main                 = Baileys utama bot (@whiskeysockets/baileys alias)
//   vendor               = vendor/cantarelllaa (dimuat terisolasi oleh baileysMornye.js)
//   vendor:<nama-folder> = Baileys lain di vendor/<nama-folder> (harus punya node_modules/protobufjs sendiri)
// Contoh: XERYUU_MEDIA_BAILEYS=vendor,main  -> vendor didahulukan, main sebagai cadangan.
//
// Bila satu Baileys gagal mengunduh, Baileys berikutnya dicoba. Kasus "kunci/alamat unduhan tidak ada" TIDAK
// dicoba ulang (Baileys lain pasti gagal sama), supaya alur pemulihan lama (cache / minta salinan ke HP) tetap jalan.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import * as baileysModule from '@whiskeysockets/baileys';
import { resolveBaileys } from './baileysLoader.js';
import { loadMornyeBaileys } from './baileysMornye.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const INPUT_MISSING = /No valid media URL or directPath|empty media key|Cannot derive from empty media key|mediaKey tidak tersedia|directPath atau URL media tidak valid/i;
const log = (...a) => { try { console.log('[MEDIA-BAILEYS]', ...a); } catch {} };

// ── Pemuat Baileys vendor lain (vendor/<folder>) ──
const folderCache = new Map();
function loadVendorFolder(folder) {
  if (folderCache.has(folder)) return folderCache.get(folder);
  const result = (() => {
    if (!/^[a-z0-9][a-z0-9._-]*$/i.test(folder)) return { api: null, reason: `nama folder vendor tidak valid: ${folder}` };
    const dir = path.join(ROOT, 'vendor', folder);
    const manifest = path.join(dir, 'package.json');
    if (!fs.existsSync(manifest)) return { api: null, reason: `folder vendor/${folder} tidak ada` };
    if (!fs.existsSync(path.join(dir, 'node_modules', 'protobufjs', 'package.json'))) {
      return { api: null, reason: `vendor/${folder}: dependensi belum terpasang (butuh node_modules/protobufjs sendiri)` };
    }
    try {
      const req = createRequire(manifest);
      const protobufPath = req.resolve('protobufjs/minimal.js');
      if (!protobufPath.startsWith(dir + path.sep)) {
        return { api: null, reason: `vendor/${folder}: protobufjs dipakai bersama; ditolak agar proto Baileys utama aman` };
      }
      const media = req('./lib/Utils/messages-media.js');
      if (typeof media.downloadContentFromMessage !== 'function') {
        return { api: null, reason: `vendor/${folder}: downloadContentFromMessage tidak ditemukan` };
      }
      return { api: { name: `vendor:${folder}`, downloadContentFromMessage: media.downloadContentFromMessage }, reason: null };
    } catch (error) {
      return { api: null, reason: `vendor/${folder}: ${error?.code ? `${error.code}: ` : ''}${error?.message || error}` };
    }
  })();
  folderCache.set(folder, result);
  return result;
}

// Mengubah spesifikasi ("main", "vendor", "vendor:nama") menjadi { name, api, reason }.
function resolveProvider(spec) {
  const key = String(spec || '').trim().toLowerCase();
  if (key === 'main') {
    try {
      const api = resolveBaileys(baileysModule);
      if (typeof api.downloadContentFromMessage !== 'function') return { name: 'main', api: null, reason: 'downloadContentFromMessage tidak ditemukan' };
      return { name: 'main', api: { name: 'main', downloadContentFromMessage: api.downloadContentFromMessage }, reason: null };
    } catch (error) {
      return { name: 'main', api: null, reason: error?.message || String(error) };
    }
  }
  if (key === 'vendor' || key === 'cantarelllaa') {
    const { api, reason } = loadMornyeBaileys();
    return { name: 'vendor', api: api ? { name: 'vendor', downloadContentFromMessage: api.downloadContentFromMessage } : null, reason };
  }
  if (key.startsWith('vendor:')) {
    const { api, reason } = loadVendorFolder(key.slice('vendor:'.length));
    return { name: key, api, reason };
  }
  return { name: key || '(kosong)', api: null, reason: 'nama Baileys tidak dikenal (pakai: main, vendor, vendor:<folder>)' };
}

export function parseOrder(raw = process.env.XERYUU_MEDIA_BAILEYS) {
  const text = String(raw ?? 'auto').trim().toLowerCase();
  if (!text || text === 'auto') return ['main', 'vendor'];
  const list = text.split(',').map((item) => item.trim()).filter(Boolean);
  return list.length ? [...new Set(list)] : ['main', 'vendor'];
}

function defaultProviders() {
  return parseOrder().map(resolveProvider);
}

// Pabrik pengunduh; dipisah dari instance bawaan supaya mudah diuji dengan provider tiruan.
export function createMediaDownloader({ getProviders = defaultProviders, logger = log } = {}) {
  let reported = false;

  const usable = () => {
    const all = getProviders();
    if (!reported) {
      reported = true;
      const text = all.map((p) => (p.api ? p.name : `${p.name} (tidak aktif: ${p.reason})`)).join(', ');
      logger(`urutan unduh media: ${text}`);
    }
    return all.filter((p) => p.api);
  };

  async function downloadBuffer(content, type, { maxBytes = Infinity } = {}) {
    const providers = usable();
    if (!providers.length) throw new Error('Tidak ada Baileys yang bisa dipakai untuk mengunduh media.');
    const errors = [];
    let firstError = null;
    for (const provider of providers) {
      try {
        const stream = await provider.api.downloadContentFromMessage(content, type);
        const chunks = [];
        let size = 0;
        for await (const chunk of stream) {
          size += chunk.length;
          if (size > maxBytes) {
            const tooBig = new Error('Ukuran berkas melebihi batas maksimum');
            tooBig.code = 'MEDIA_TOO_LARGE';
            throw tooBig;
          }
          chunks.push(chunk);
        }
        const buffer = Buffer.concat(chunks);
        if (!buffer.length) throw new Error('Hasil unduhan media kosong');
        if (errors.length) logger(`${errors[0].split(':')[0]} gagal, ${provider.name} berhasil (${Math.round(buffer.length / 1024)} KB)`);
        return { buffer, provider: provider.name };
      } catch (error) {
        firstError = firstError || error;
        // Bukan salah Baileys: data masuk memang kurang / berkas terlalu besar -> jangan coba yang lain.
        if (error?.code === 'MEDIA_TOO_LARGE' || INPUT_MISSING.test(String(error?.message || error))) {
          if (!errors.length) throw error;
          break;
        }
        errors.push(`${provider.name}: ${String(error?.message || error).replace(/\s+/g, ' ').slice(0, 160)}`);
      }
    }
    if (firstError && errors.length) {
      firstError.providerErrors = errors;
      logger(`semua Baileys gagal mengunduh media -> ${errors.join(' | ')}`);
    }
    throw firstError || new Error('Unduhan media gagal.');
  }

  return { downloadBuffer, report: () => getProviders().map((p) => ({ name: p.name, active: Boolean(p.api), reason: p.reason || '' })) };
}

const defaultDownloader = createMediaDownloader();

// downloadMediaBuffer(content, 'image'|'video'|'audio'|'sticker'|'document', { maxBytes }) -> { buffer, provider }
export const downloadMediaBuffer = (content, type, options) => defaultDownloader.downloadBuffer(content, type, options);
export const mediaBaileysReport = () => defaultDownloader.report();

export default { downloadMediaBuffer, mediaBaileysReport, createMediaDownloader, parseOrder };
