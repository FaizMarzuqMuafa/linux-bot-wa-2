import gameHub from '../../library/games.js';

const COMMANDS = ['tebak', 'tebakibukota', 'tebakhitung', 'tebakperibahasa', 'petunjuk', 'nyerah', 'skortebak'];

export default {
  name: 'game:tebak',
  commands: COMMANDS,
  async execute(ctx = {}) {
    const send = ctx.replyV1 || ctx.reply;
    const gameCtx = {
      conn: ctx.conn,
      m: ctx.m,
      args: Array.isArray(ctx.args) ? ctx.args : [],
      text: String(ctx.text ?? ''),
      prefix: ctx.prefix || '.',
      reply: async (message, options = {}) => {
        if (typeof send === 'function') return send(message, options);
        return ctx.conn?.sendMessage?.(ctx.m?.chat, { text: String(message ?? '') }, { quoted: ctx.m });
      }
    };
    const handled = await gameHub.quizCommand(ctx.command, gameCtx);
    return handled !== false;
  }
};
