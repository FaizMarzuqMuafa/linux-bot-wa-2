

import gameHub from '../../library/games.js';

const START = {
  tebakheroml: 'tebakheroml',
  tebakjkt: 'tebakjkt',
  tebaksurah: 'tebaksurah',
  tebakan: 'tebakan', tebaktebakan: 'tebakan', riddle: 'tebakan',
  tekateki: 'tekateki',
  tebakwarna: 'tebakwarna', warnagame: 'tebakwarna', namawarna: 'tebakwarna',
  whowarna: 'whowarna',
  tbendera: 'tebakbendera', bendera: 'tebakbendera', flaggame: 'tebakbendera',
  tk: 'tebakkata',
  emojiquiz: 'tebakemoji',
  siapakahaku: 'siapaaku', apakahaku: 'siapaaku'
};

const HINT = new Set(['whohero', 'whojkt', 'whosurah', 'whoflag', 'whoteka', 'calo']);

export default {
  name: 'game:tebak-extra',
  commands: [...Object.keys(START), ...HINT, 'who'],
  async execute(ctx = {}) {
    const send = ctx.replyV1 || ctx.reply;
    const command = String(ctx.command || '').toLowerCase();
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
    if (HINT.has(command)) return (await gameHub.quizCommand('petunjuk', gameCtx)) !== false;
    if (command === 'who') {
      const info = gameHub.getActiveGame(ctx.m?.chat);
      if (!info) return (await gameCtx.reply('❌ Tidak ada game yang sedang berjalan.')), true;
      const starter = String(info.starter || '').split('@')[0];
      await gameCtx.reply(`🎮 *${info.title}* dimulai oleh @${starter}\n⏱️ Sisa ${info.left} detik`, { mentions: info.starter ? [info.starter] : [] });
      return true;
    }
    const game = START[command];
    if (!game) return false;
    return (await gameHub.startLegacyGameForCase(game, gameCtx)) !== false;
  }
};
