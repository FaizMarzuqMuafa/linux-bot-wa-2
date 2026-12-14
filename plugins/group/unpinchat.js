import { setWhatsAppChatPin } from '../../library/chatPinService.js';

export default {
  name: 'command:unpinchat',
  commands: ['unpinchat'],
  async execute(context = {}) {
    const reply = context.replyV1 || context.reply;
    const conn = context.conn;
    const message = context.m;
    if (!context.isCreator && !context.isOwner) {
      if (typeof reply === 'function') await reply('⛔ Perintah ini khusus owner bot.');
      return true;
    }
    try {
      const result = await setWhatsAppChatPin(conn, message?.chat, false);
      if (!result.submitted) throw new Error('WhatsApp tidak menerima permintaan lepas pin chat.');
      if (typeof reply === 'function') await reply('📍 Permintaan lepas pin chat sudah dikirim ke WhatsApp. Cek status setelah chat tersinkron.');
    } catch (error) {
      if (typeof reply === 'function') await reply(`❌ Gagal melepas sematan chat: ${String(error?.message || error).slice(0, 180)}`);
    }
    return true;
  }
};
