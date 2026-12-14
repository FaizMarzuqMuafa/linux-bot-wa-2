export default {
  name: 'disabled:spamcallvideo',
  commands: ['spamcallvideo'],
  async execute(context = {}) {
    const reply = typeof context.replyV1 === 'function' ? context.replyV1 : context.reply;
    if (typeof reply === 'function') await reply('⛔ Pengiriman panggilan massal atau payload gangguan ke nomor lain dinonaktifkan.');
    return true;
  }
};
