import {
  isPrivateAIChat,
  isXeryuuAIResponderEnabled,
  setXeryuuAIResponderEnabled
} from '../../../library/xeryuuAiResponderState.js';

const normalizeText = value => String(value ?? '').trim().toLowerCase();

const handler = async (m, { text, usedPrefix = '.', command = 'waguri', isAdmin = false, isCreator = false, isOwner = false } = {}) => {
  const chatId = String(m?.chat || '');
  if (!chatId) return m.reply('❌ Chat tidak terdeteksi.');

  if (m.isGroup && !isAdmin && !isCreator) {
    return m.reply('⛔ Di grup, pengaturan AI responder hanya bisa diubah admin grup atau owner bot.');
  }

  const action = normalizeText(text).split(/\s+/)[0];
  const privateChat = isPrivateAIChat(chatId);
  const enabled = isXeryuuAIResponderEnabled(chatId, false);

  if (!action || action === 'status') {
    return m.reply([
      '🤖 *XERYUU AI RESPONDER*',
      '',
      privateChat
        ? `Status seluruh chat pribadi: *${enabled ? 'AKTIF' : 'NONAKTIF'}*`
        : `Status grup ini: *${enabled ? 'AKTIF' : 'NONAKTIF'}*`,
      '',
      `• ${usedPrefix + command} on — aktifkan balasan AI`,
      `• ${usedPrefix + command} off — matikan balasan AI`,
      `• ${usedPrefix + command} status — cek status`,
      '',
      privateChat
        ? 'Pengaturan ini berlaku global untuk semua chat pribadi, bukan hanya chat tempat command dikirim.'
        : 'Pengaturan ini hanya berlaku untuk grup ini. AI membalas ketika pesan me-reply pesan dari bot.'
    ].join('\n'));
  }

  if (action === 'on' || action === 'aktif') {
    if (privateChat && !isCreator && !isOwner) return m.reply('⛔ Hanya owner bot yang dapat mengubah AI untuk seluruh chat pribadi.');
    try {
      setXeryuuAIResponderEnabled(chatId, true);
      return m.reply(privateChat
        ? '✅ *AI Private GLOBAL diaktifkan.* Semua chat pribadi dapat menerima balasan AI otomatis.'
        : '✅ *AI Responder grup diaktifkan.* AI membalas saat pesan me-reply pesan bot di grup ini.');
    } catch (error) {
      console.error('[XERYUU AI RESPON] Gagal mengaktifkan:', error?.stack || error);
      return m.reply('❌ Pengaturan AI responder gagal disimpan. Periksa izin tulis folder data.');
    }
  }

  if (action === 'off' || action === 'nonaktif') {
    if (privateChat && !isCreator && !isOwner) return m.reply('⛔ Hanya owner bot yang dapat mengubah AI untuk seluruh chat pribadi.');
    try {
      setXeryuuAIResponderEnabled(chatId, false);
      return m.reply(privateChat
        ? '✅ *AI Private GLOBAL dinonaktifkan.* Seluruh chat pribadi berhenti menerima balasan AI.'
        : '✅ *AI Responder dinonaktifkan* untuk grup ini.');
    } catch (error) {
      console.error('[XERYUU AI RESPON] Gagal menonaktifkan:', error?.stack || error);
      return m.reply('❌ Pengaturan AI responder gagal disimpan. Periksa izin tulis folder data.');
    }
  }

  return m.reply(`Format perintah tidak dikenal.\nGunakan *${usedPrefix + command} on*, *${usedPrefix + command} off*, atau *${usedPrefix + command} status*.`);
};

handler.help = ['waguri <on/off/status>', 'privateai <on/off/status>'];
handler.tags = ['ai'];
handler.command = /^(?:waguri|privateai)$/i;
handler.limit = false;

export default handler;
