import { handleChessCommand } from './chess.js';

export default {
  name: 'richbattlechess',
  commands: ['richbattlechess'],
  async execute(context = {}) {
    const { conn, m } = context;
    const reply = context.replyV1 || context.reply;
    await handleChessCommand(context, 'richbattlechess', async () => {
      try {
        const richhtml = await import('../../library/richhtml.js');
        await richhtml.default.sendRichHtmlGame(conn, m.chat, 'battle-chess');
      } catch (error) {
        console.error('[RICHHTML battle-chess]', error?.stack || error);
        await reply(`❌ Gagal membuka Battle Chess: ${error?.message || error}`);
      }
    });
    return true;
  }
};
