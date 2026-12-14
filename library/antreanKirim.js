import crypto from 'node:crypto';
import chalk from 'chalk';
import { perluKonversiInteraktif, kirimInteraktifKonversi } from './interactiveCompat.js';

// Antrean kirim: memberi jeda antar pesan per chat, mengulang kiriman yang kena rate limit,
// dan mencatat ID setiap pesan yang dikirim bot supaya bot bisa mengenali pesannya sendiri.

const jarakKirimMs = 400;
const percobaanMaks = 4;
const jedaDasarMs = 1500;
const jendelaSpamMs = 1500;

const kunciMedia = ['image', 'video', 'audio', 'document', 'sticker'];

const tunggu = ms => new Promise(resolve => setTimeout(resolve, ms));

function kenaRateLimit(error) {
  const status = error?.output?.statusCode ?? error?.data ?? error?.statusCode;
  return status === 429 || /rate[-_ ]?overlimit|rate[ -]?limit|too many requests|\b429\b/i.test(String(error?.message || ''));
}

function membawaMedia(isi) {
  return Boolean(isi && typeof isi === 'object' && kunciMedia.some(kunci => isi[kunci] != null));
}

function gagalUploadMedia(error) {
  return /media upload failed|failed to upload|upload.*(fail|timeout|timed out)|fetch failed|socket hang up|ECONNRESET|ETIMEDOUT|EAI_AGAIN|ENOTFOUND|UND_ERR/i.test(
    `${error?.message || ''} ${error?.code || ''} ${error?.cause?.code || ''}`
  );
}

// ---------------------------------------------------------------------------
// Catatan pesan yang dikirim bot sendiri
// ---------------------------------------------------------------------------
// Di chat "kirim pesan ke diri sendiri", pesan user dan pesan bot sama-sama berstatus fromMe.
// Dengan catatan ini bot bisa membedakan: pesan yang ID-nya tercatat berarti kiriman bot, sisanya
// kiriman user dari HP-nya.

const batasCatatanBot = 4000;
const umurCatatanBotMs = 10 * 60_000;

const buatIdPesan = () => `3EB0${crypto.randomBytes(18).toString('hex').toUpperCase()}`;

function catatanBot(conn) {
  if (!conn.__pesanBotTerkirim) {
    Object.defineProperty(conn, '__pesanBotTerkirim', { value: new Map(), configurable: true });
  }
  return conn.__pesanBotTerkirim;
}

export function catatPesanBot(conn, idPesan) {
  if (!conn || !idPesan) return;
  const catatan = catatanBot(conn);
  const sekarang = Date.now();
  catatan.set(String(idPesan), sekarang);
  if (catatan.size <= batasCatatanBot) return;
  for (const [id, waktu] of catatan) {
    if (sekarang - waktu > umurCatatanBotMs) catatan.delete(id);
  }
}

export function pesanDariBot(conn, idPesan) {
  if (!conn || !idPesan) return false;
  const waktu = conn.__pesanBotTerkirim?.get(String(idPesan));
  return waktu !== undefined && Date.now() - waktu <= umurCatatanBotMs;
}

// ---------------------------------------------------------------------------
// Antrean kirim
// ---------------------------------------------------------------------------

export function pasangAntreanKirim(conn) {
  if (conn.__antreanKirimPasang) return;
  Object.defineProperty(conn, '__antreanKirimPasang', { value: true, configurable: true });

  const slotBerikut = new Map();
  const kirimAsli = conn.sendMessage.bind(conn);

  conn.sendMessage = async (chat, isi, opsi, ...lainnya) => {
    const sekarang = Date.now();
    const giliran = Math.max(sekarang, slotBerikut.get(chat) || 0);
    slotBerikut.set(chat, giliran + jarakKirimMs);
    if (giliran > sekarang) await tunggu(giliran - sekarang);

    // ID dibuat dan dicatat sebelum kirim: pesan masuk "gema" dari kiriman sendiri bisa tiba
    // sebelum sendMessage selesai, dan harus sudah dikenali sebagai pesan bot.
    const opsiKirim = { ...(opsi || {}) };
    if (!opsiKirim.messageId) opsiKirim.messageId = buatIdPesan();
    catatPesanBot(conn, opsiKirim.messageId);

    // Pesan interaktif bentuk lama (interactiveMessage dengan title/footer/thumbnail) tidak lagi
    // dikenali fork Baileys dan gagal dengan "Invalid media type"; dikonversi lalu dikirim lewat relay.
    if (perluKonversiInteraktif(isi)) {
      const hasil = await kirimInteraktifKonversi(conn, chat, isi, opsiKirim);
      catatPesanBot(conn, hasil?.key?.id);
      return hasil;
    }

    let sudahSegarkanMedia = false;
    for (let percobaan = 1; ; percobaan += 1) {
      try {
        const hasil = await kirimAsli(chat, isi, opsiKirim, ...lainnya);
        catatPesanBot(conn, hasil?.key?.id);
        return hasil;
      } catch (error) {
        // Isi pesan yang tidak dikenali Baileys jatuh ke jalur media dan gagal dengan pesan ini;
        // log nama kuncinya supaya bentuk pesan yang bermasalah langsung kelihatan.
        if (/Invalid media type/i.test(String(error?.message || ''))) {
          const kunci = isi && typeof isi === 'object' ? Object.keys(isi).join(', ') : typeof isi;
          console.error(chalk.red(`KIRIM PESAN ERROR Invalid media type, bentuk isi pesan tidak dikenali Baileys. Kunci isi pesan: ${kunci}`));
        }
        // Token/koneksi upload media yang basi bikin kiriman pertama gagal dan baru berhasil di
        // kiriman berikutnya (user harus mengetik command dua kali). Segarkan lalu coba sekali lagi.
        if (!sudahSegarkanMedia && membawaMedia(isi) && gagalUploadMedia(error)) {
          sudahSegarkanMedia = true;
          console.warn('[KIRIM ULANG] upload media gagal, menyegarkan koneksi media:', error?.message || error);
          try { await conn.refreshMediaConn?.(true); } catch {}
          await tunggu(300);
          percobaan -= 1;
          continue;
        }
        if (!kenaRateLimit(error) || percobaan >= percobaanMaks) throw error;
        await tunggu(jedaDasarMs * 2 ** (percobaan - 1));
      }
    }
  };

  setInterval(() => {
    const batas = Date.now() - 60_000;
    for (const [chat, waktu] of slotBerikut) if (waktu < batas) slotBerikut.delete(chat);
  }, 60_000).unref();
}

// ---------------------------------------------------------------------------
// Penahan command identik yang dikirim berulang
// ---------------------------------------------------------------------------

const perintahTerakhir = new Map();

export function perintahSpam(pengirim, teks) {
  const kunci = `${pengirim}|${String(teks).trim().toLowerCase()}`;
  const sekarang = Date.now();
  const terakhir = perintahTerakhir.get(kunci) || 0;
  const diblokir = sekarang - terakhir < jendelaSpamMs;
  if (!diblokir) perintahTerakhir.set(kunci, sekarang);
  if (perintahTerakhir.size > 2000) {
    for (const [isi, waktu] of perintahTerakhir) if (sekarang - waktu > jendelaSpamMs) perintahTerakhir.delete(isi);
  }
  return diblokir;
}

// ---------------------------------------------------------------------------
// Penahan banjir command (semua command, bukan hanya yang identik)
// ---------------------------------------------------------------------------
// Satu pengirim yang mengetik banyak command berturut-turut membuat bot membalas, membaca, dan
// mengirim presence sekaligus. Lonjakan kiriman itu membuat WhatsApp menolak (rate-overlimit) dan
// koneksi berujung bad session. Batas ini memotong lonjakan di pintu masuk, sebelum ada kiriman apa pun.

const jendelaBanjirMs = 10_000;
const batasBanjir = 6;
const blokirBanjirMs = 20_000;

const riwayatBanjir = new Map();

export function banjirCommand(pengirim) {
  const sekarang = Date.now();
  let data = riwayatBanjir.get(pengirim);
  if (!data) {
    data = { waktu: [], blokirSampai: 0, sudahDiberitahu: false };
    riwayatBanjir.set(pengirim, data);
  }

  if (sekarang < data.blokirSampai) {
    const perluPemberitahuan = !data.sudahDiberitahu;
    data.sudahDiberitahu = true;
    return { diblokir: true, perluPemberitahuan, sisaMs: data.blokirSampai - sekarang };
  }

  data.waktu = data.waktu.filter(waktu => sekarang - waktu < jendelaBanjirMs);
  data.waktu.push(sekarang);
  if (data.waktu.length > batasBanjir) {
    data.waktu = [];
    data.blokirSampai = sekarang + blokirBanjirMs;
    data.sudahDiberitahu = true;
    return { diblokir: true, perluPemberitahuan: true, sisaMs: blokirBanjirMs };
  }

  data.sudahDiberitahu = false;
  if (riwayatBanjir.size > 2000) {
    for (const [kunci, isi] of riwayatBanjir) {
      if (sekarang > isi.blokirSampai && !isi.waktu.some(waktu => sekarang - waktu < jendelaBanjirMs)) riwayatBanjir.delete(kunci);
    }
  }
  return { diblokir: false };
}
