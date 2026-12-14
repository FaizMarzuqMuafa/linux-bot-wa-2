import { pesanDariBot } from './antreanKirim.js';

// Penentu apakah sebuah pesan media boleh diproses oleh fitur yang menunggu kiriman user
// (cekqr dan sejenisnya).
//
// Kasus utama: bot dipasang di nomor user sendiri, lalu user memakainya lewat chat
// "kirim pesan ke diri sendiri". Semua pesan di sana berstatus fromMe, baik yang diketik user
// dari HP-nya maupun yang dikirim bot. Jadi fromMe saja bukan alasan untuk membuang pesan;
// yang dibuang hanya pesan yang memang dikirim bot sendiri.

const buangPerangkat = jid => String(jid || '').replace(/:\d+(?=@)/, '').toLowerCase();

export function bolehProsesMedia(conn, pesan) {
  const key = pesan?.key;
  if (!key) return false;
  if (!key.fromMe) return true;
  return !pesanDariBot(conn, key.id);
}

// True kalau chat ini adalah chat "kirim pesan ke diri sendiri" milik akun bot.
export function chatSendiri(conn, pesan) {
  const identitasBot = [conn?.user?.id, conn?.user?.lid, conn?.user?.jid]
    .filter(Boolean)
    .map(buangPerangkat);
  if (!identitasBot.length) return false;

  const kandidatChat = [pesan?.chat, pesan?.key?.remoteJid, pesan?.key?.remoteJidAlt]
    .filter(Boolean)
    .map(buangPerangkat);
  return kandidatChat.some(chat => identitasBot.includes(chat));
}
