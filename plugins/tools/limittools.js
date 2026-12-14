import { getUsage, getLimits, setLimits, COST_PER_COMMAND } from '../../library/toolsLimit.js';

export default {
  name: 'tools:limittools',
  commands: ["limittools", "settoolslimit"],
  async execute(ctx = {}) {
    const reply = ctx.replyV1 || ctx.reply;
    if (typeof reply !== 'function') return true;
    const prefix = ctx.prefix || '.';
    const isOwner = Boolean(ctx.isCreator || ctx.isOwner);

    if (String(ctx.command).toLowerCase() === 'settoolslimit') {
      if (!isOwner) { await reply('⛔ Perintah ini khusus owner bot.'); return true; }
      const [free, premium] = Array.isArray(ctx.args) ? ctx.args : [];
      if (!Number.isFinite(Number(free)) || !Number.isFinite(Number(premium)) || Number(free) < 1 || Number(premium) < 1) {
        const now = getLimits();
        await reply(`Contoh: *${prefix}settoolslimit 50 500*\n\nSaat ini: biasa ${now.free}/hari · premium ${now.premium}/hari`);
        return true;
      }
      const next = setLimits({ free, premium });
      await reply(`✅ Limit tools diperbarui\n👤 User biasa : ${next.free}/hari\n👑 Premium    : ${next.premium}/hari`);
      return true;
    }

    const jid = ctx.m?.sender;
    const info = getUsage(jid, Boolean(ctx.isPremium));
    const lines = ['╭──「 🛠️ *LIMIT TOOLS* 」', '│'];
    if (isOwner) {
      lines.push('│ 👑 Owner: tanpa batas');
    } else {
      const filled = Math.round((info.used / info.max) * 10);
      lines.push(
        `│ 📦 Status : ${info.premium ? '👑 Premium' : '👤 User biasa'}`,
        `│ ✅ Terpakai: *${info.used}/${info.max}*`,
        `│ 🎯 Sisa    : *${info.remaining}* (${info.commandsLeft} command)`,
        `│ ${'▰'.repeat(Math.min(10, filled))}${'▱'.repeat(10 - Math.min(10, filled))}`
      );
    }
    lines.push('│', `├─ 👤 Biasa ${info.limits.free}/hari · 👑 Premium ${info.limits.premium}/hari`, '├─ 🕛 Reset otomatis pukul 00.00 WIB', `╰─ 1 command = ${COST_PER_COMMAND} limit (game & RPG gratis)`);
    await reply(lines.join('\n'));
    return true;
  }
};
