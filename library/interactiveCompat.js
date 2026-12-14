// KOMPATIBILITAS PESAN INTERAKTIF
//
// Banyak command (sc, buysc, tqto, cpanel, developer, dan semua menu kategori) mengirim pesan
// interaktif dengan bentuk lama:
//
//   conn.sendMessage(chat, { interactiveMessage: { title, footer, thumbnail, nativeFlowMessage } })
//
// Fork Baileys yang terpasang tidak lagi mengenali properti interactiveMessage tingkat atas itu,
// sehingga isinya jatuh ke jalur "kirim media" dan gagal dengan "Invalid media type".
//
// Modul ini mengubah bentuk lama tersebut menjadi proto InteractiveMessage lalu mengirimnya lewat
// relayMessage, cara yang sama dengan pesan interaktif lain di bot ini yang sudah terbukti jalan
// (difficultyPicker, transactionQrInteractive). Dipanggil otomatis dari antrean kirim, jadi tidak
// ada command yang perlu diubah satu per satu.
import chalk from 'chalk';
import { resolveBaileys } from './baileysLoader.js';

let baileysCache = null;

async function loadBaileys() {
  if (!baileysCache) {
    const namespace = await import('@whiskeysockets/baileys');
    const { proto, generateWAMessageFromContent, prepareWAMessageMedia } = resolveBaileys(namespace);
    baileysCache = { proto, generateWAMessageFromContent, prepareWAMessageMedia };
  }
  return baileysCache;
}

// Log error: merah lewat chalk, tanpa tanda kurung siku.
function logError(tahap, error) {
  const detail = String(error?.stack || error?.message || error).replace(/[\[\]]/g, '');
  console.error(chalk.red(`PESAN INTERAKTIF ERROR pada tahap ${tahap}: ${detail}`));
}

const teks = nilai => (nilai == null ? '' : typeof nilai === 'object' ? String(nilai.text ?? '') : String(nilai));

// Bentuk lama dikenali dari isinya: ada teks/gambar/tombol di tingkat atas dan bukan bentuk
// carousel. Bentuk proto murni (header/body berupa objek di dalam generateWAMessageFromContent)
// tidak pernah lewat sini karena tidak dikirim lewat sendMessage.
export function perluKonversiInteraktif(isi) {
  const im = isi && typeof isi === 'object' ? isi.interactiveMessage : null;
  if (!im || typeof im !== 'object') return false;
  if (typeof im.toJSON === 'function' || im.carouselMessage || Array.isArray(im.cards)) return false;
  return Boolean(
    im.title != null || im.body != null || im.footer != null || im.thumbnail != null
    || im.image != null || im.video != null || im.nativeFlowMessage || Array.isArray(im.buttons)
  );
}

function sumberMedia(im) {
  if (im.image != null) return { jenis: 'image', nilai: im.image };
  if (im.thumbnail != null) return { jenis: 'image', nilai: im.thumbnail };
  if (im.video != null) return { jenis: 'video', nilai: im.video };
  return null;
}

const keBentukMedia = nilai => (typeof nilai === 'string' ? { url: nilai } : nilai);

async function siapkanHeaderMedia(conn, im, deps) {
  const sumber = sumberMedia(im);
  if (!sumber || typeof deps.prepareWAMessageMedia !== 'function') return {};
  try {
    const hasil = await deps.prepareWAMessageMedia(
      { [sumber.jenis]: keBentukMedia(sumber.nilai) },
      { upload: conn.waUploadToServer }
    );
    return hasil || {};
  } catch (error) {
    // Gambar gagal diunduh/diunggah (misalnya hosting gambar sedang down): pesan tetap dikirim
    // tanpa gambar, jangan sampai command gagal total gara-gara hiasan.
    logError('menyiapkan gambar header', error);
    return {};
  }
}

export async function kirimInteraktifKonversi(conn, chat, isi, opsi = {}, deps) {
  let tahap = 'memuat Baileys';
  try {
    return await jalankanKonversi(conn, chat, isi, opsi, deps, tahap0 => { tahap = tahap0; });
  } catch (error) {
    logError(tahap, error);
    throw error;
  }
}

async function jalankanKonversi(conn, chat, isi, opsi, deps, tandai) {
  const { proto, generateWAMessageFromContent, prepareWAMessageMedia } = deps || await loadBaileys();
  tandai('memeriksa struktur InteractiveMessage');
  const interactive = proto?.Message?.InteractiveMessage;
  if (!interactive?.fromObject || !interactive.Header?.fromObject || !interactive.Body?.fromObject
    || !interactive.Footer?.fromObject || !interactive.NativeFlowMessage?.fromObject) {
    throw new Error('Struktur InteractiveMessage tidak kompatibel pada build Baileys ini.');
  }

  const im = isi.interactiveMessage;
  const punyaBody = im.body != null;
  // Bentuk lama: title adalah isi pesan utama. Kalau body ada, title menjadi judul header.
  const teksBody = punyaBody ? teks(im.body) : teks(im.title);
  const judulHeader = punyaBody ? teks(im.title ?? im.header) : '';

  tandai('menyiapkan gambar header');
  const media = await siapkanHeaderMedia(conn, im, { prepareWAMessageMedia });
  const nativeFlow = im.nativeFlowMessage || {};
  const buttons = Array.isArray(nativeFlow.buttons) ? nativeFlow.buttons : (Array.isArray(im.buttons) ? im.buttons : []);

  const dasar = {
    header: interactive.Header.fromObject({
      title: judulHeader,
      hasMediaAttachment: Boolean(media.imageMessage || media.videoMessage),
      ...media
    }),
    body: interactive.Body.fromObject({ text: teksBody }),
    nativeFlowMessage: interactive.NativeFlowMessage.fromObject({
      buttons,
      messageParamsJson: String(nativeFlow.messageParamsJson ?? im.messageParamsJson ?? '{}')
    })
  };
  if (im.footer != null) dasar.footer = interactive.Footer.fromObject({ text: teks(im.footer) });
  if (im.contextInfo) dasar.contextInfo = im.contextInfo;

  tandai('menyusun pesan interaktif');
  const pesan = interactive.fromObject(dasar);
  const keluar = generateWAMessageFromContent(chat, {
    viewOnceMessage: {
      message: {
        messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
        interactiveMessage: pesan
      }
    }
  }, { quoted: opsi.quoted, userJid: conn.user?.id, messageId: opsi.messageId });

  if (!keluar?.key?.id || !keluar?.message) throw new Error('WhatsApp tidak menghasilkan key pesan interaktif.');

  tandai('mengirim pesan interaktif');
  await conn.relayMessage(chat, keluar.message, { messageId: keluar.key.id });
  return keluar;
}

export default { perluKonversiInteraktif, kirimInteraktifKonversi };
