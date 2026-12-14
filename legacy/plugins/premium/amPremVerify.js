
import axios from 'axios';

const BASE_URL = 'https://am.zervida.my.id';
const API_LINK = `${BASE_URL}/api/amprem/link`;
const API_CLAIM = `${BASE_URL}/api/amprem/claim`;
const SESSION_TIMEOUT_MS = 5 * 60 * 1000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAGIC_LINK_PATTERN = /^https?:\/\/alight-creative\.firebaseapp\.com\/\S+$/i;

const pendingSessions = new Map();

function clearSession(sender) {
  const current = pendingSessions.get(sender);
  if (current?.timer) clearTimeout(current.timer);
  pendingSessions.delete(sender);
}

function armSessionTimeout(sender) {
  const timer = setTimeout(() => {
    if (pendingSessions.get(sender)?.timer !== timer) return;
    pendingSessions.delete(sender);
    Promise.resolve(replyv1('⌛ Proses Alight Motion Premium dibatalkan otomatis (lewat 5 menit tanpa link).')).catch(() => {});
  }, SESSION_TIMEOUT_MS);
  if (timer.unref) timer.unref();
  return timer;
}

function extractErrorDetail(error) {
  return error.response?.data?.error || error.response?.data?.message || error.message || 'Coba lagi nanti.';
}

async function requestMagicLink(email) {
  const { data = {} } = await axios.post(API_LINK, { email }, {
    headers: { 'content-type': 'application/json' },
    timeout: 30000
  });
  return data;
}

async function claimAlightMotionPremium(email, link) {
  const { data = {} } = await axios.post(API_CLAIM, { email, link }, {
    headers: { 'content-type': 'application/json' },
    timeout: 60000
  });
  return data;
}

async function reactSafely(conn, m, emoji) {
  try {
    await conn.sendMessage(m.chat, { react: { text: emoji, key: m.key } });
  } catch {}
}

async function finishAlightMotionClaim(conn, m, email, link) {
  await replyv1('⏳ *Memverifikasi & klaim Alight Motion Premium...*');
  try {
    const data = await claimAlightMotionPremium(email, link);
    if (data.status === 'premium' || data.success) {
      await reactSafely(conn, m, '✅');
      return replyv1(
        `🎉 *ALIGHT MOTION PREMIUM AKTIF!*\n\n` +
        `📧 *Email:* ${email}\n` +
        `💎 *Status:* PREMIUM\n\n` +
        `📱 Silakan buka aplikasi Alight Motion di HP kamu!`
      );
    }
    await reactSafely(conn, m, '❌');
    return replyv1(`⚠️ *Klaim belum berhasil.*\n\nError: ${data.error || data.message || 'Coba lagi nanti.'}`);
  } catch (error) {
    await reactSafely(conn, m, '❌');
    return replyv1(`❌ *Gagal klaim:* ${extractErrorDetail(error)}`);
  }
}

let handler = async (m, { conn, text, usedPrefix, isOwner, command }) => {
  let chat = global.db.data.chats[m.chat] || {};
  let user = global.db.data.users[m.sender] || {};
  let isPremium = user.premium;
  let amMode = chat.am_mode;

  if (!amMode && !isPremium && !isOwner) {
    return replyv1(`❌ *Akses Ditolak!*\n\nFitur ini khusus pengguna *Premium*. \nMintalah owner bot untuk mengaktifkan *AM Mode* (Ketik: *${usedPrefix}ammode on*) agar fitur ini gratis digunakan di grup ini!`);
  }

  const sender = m.sender;
  const body = String(text || '').trim();
  const lower = body.toLowerCase();

  // Batalkan proses yang masih menunggu magic link
  if (lower === 'batal' || lower === 'cancel') {
    if (!pendingSessions.has(sender)) {
      return replyv1('⚠️ Tidak ada proses Alight Motion Premium yang sedang berjalan.');
    }
    clearSession(sender);
    return replyv1(`✅ Proses Alight Motion Premium dibatalkan.\nKetik *${usedPrefix}amprem2 email@kamu.com* untuk memulai lagi.`);
  }

  // Command verifikasi: wajib menyertakan magic link
  if (command === 'ampremverify2' || command === 'ampverify') {
    if (!body) {
      return replyv1(`❌ *Magic link belum diberikan*\n\nContoh:\n${usedPrefix}${command} https://alight-creative.firebaseapp.com/...`);
    }

    const parts = body.split(/\s+/).filter(Boolean);
    const emailFromText = parts.find(v => EMAIL_PATTERN.test(v));
    const linkFromText = parts.find(v => MAGIC_LINK_PATTERN.test(v)) || (MAGIC_LINK_PATTERN.test(body) ? body : null);
    const session = pendingSessions.get(sender);
    const targetEmail = emailFromText || session?.email;

    if (!linkFromText) {
      return replyv1(`❌ *Link tidak valid*\n\nKirim magic link lengkap dari email kamu, contoh:\n${usedPrefix}${command} https://alight-creative.firebaseapp.com/...`);
    }
    if (!targetEmail) {
      return replyv1(`❌ *Session tidak ditemukan*\n\nSilakan mulai ulang dengan:\n${usedPrefix}amprem2 email@gmail.com`);
    }

    clearSession(sender);
    return finishAlightMotionClaim(conn, m, targetEmail, linkFromText);
  }

  // Command utama: email saja, atau email + link sekaligus
  if (!body) {
    return replyv1(
      `✨ *Alight Motion Premium*\n\n` +
      `Masukkan email kamu.\n\n` +
      `Contoh:\n${usedPrefix}${command} email@gmail.com\n\n` +
      `Kalau sudah punya magic link, bisa langsung:\n${usedPrefix}${command} email@gmail.com https://alight-creative.firebaseapp.com/...\n\n` +
      `Ketik *${usedPrefix}${command} batal* untuk membatalkan proses yang sedang berjalan.`
    );
  }

  const parts = body.split(/\s+/).filter(Boolean);
  const email = parts.find(v => EMAIL_PATTERN.test(v));
  const link = parts.find(v => MAGIC_LINK_PATTERN.test(v));

  if (!email) {
    return replyv1(`❌ *Email tidak valid*\n\nContoh:\n${usedPrefix}${command} email@gmail.com`);
  }

  if (link) {
    clearSession(sender);
    return finishAlightMotionClaim(conn, m, email, link);
  }

  await replyv1(`⏳ *Mengirim magic link...*\n\n📧 Email: ${email}`);

  try {
    const data = await requestMagicLink(email);
    if (data?.status === 'premium') {
      clearSession(sender);
      await reactSafely(conn, m, '✅');
      return replyv1('🎉 *Akun Alight Motion ini sudah Premium!*');
    }
  } catch (error) {
    clearSession(sender);
    await reactSafely(conn, m, '❌');
    return replyv1(`❌ *Gagal mengirim link:* ${extractErrorDetail(error)}`);
  }

  clearSession(sender);
  const timer = armSessionTimeout(sender);
  pendingSessions.set(sender, { email, timer });

  await reactSafely(conn, m, '📩');
  return replyv1(
    `📩 *Magic link telah dikirim ke:* ${email}\n\n` +
    `1. Cek Inbox / folder Spam email kamu.\n` +
    `2. Salin tautan *"Sign in to Alight Creative"*.\n` +
    `3. Kirim tautan itu ke sini dalam 5 menit, bisa langsung atau lewat:\n   ${usedPrefix}ampverify <link>\n\n` +
    `Untuk membatalkan, ketik: ${usedPrefix}${command} batal`
  );
};

handler.help = ['amprem2 <email>', 'ampremverify2 <magic-link>', 'ampverify <magic-link>'];
handler.tags = ['premium'];
handler.command = ['amprem2', 'ampremverify2', 'ampverify'];

export default handler;
