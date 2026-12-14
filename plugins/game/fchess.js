import { handleChessCommand } from './chess.js';

export default {
  name: 'fchess',
  commands: ['fchess'],
  async execute(context = {}) {
    const { conn, m } = context;
    const reply = context.replyV1 || context.reply;
    await handleChessCommand(context, 'fchess', async () => {
      try {
        const richhtml = await import('../../library/richhtml.js');
        await richhtml.default.sendRichHtmlGame(conn, m.chat, 'chess-ultimate');
      } catch (error) {
        console.error('[RICHHTML chess ultimate]', error?.stack || error);
        await reply(`❌ Gagal membuka Chess Xeryuu Ultimate: ${error?.message || error}`);
      }
    });
    return true;
  }
};
