import { handleChessCommand } from './chess.js';

export default {
  name: 'catur',
  commands: ['catur'],
  async execute(context = {}) {
    const { conn, m } = context;
    const reply = context.replyV1 || context.reply;
    await handleChessCommand(context, 'catur', async () => {
      try {
        const richhtml = await import('../../library/richhtml.js');
        await richhtml.default.sendRichHtmlGame(conn, m.chat, 'chess');
      } catch (error) {
        console.error('[RICHHTML chess]', error?.stack || error);
        await reply(`❌ Gagal membuka Mini Chess: ${error?.message || error}`);
      }
    });
    return true;
  }
};
