import {
  MAX_WARNINGS, readWarnings, saveWarnings, findParticipant, resolveTarget, mentionFor, findStoredKeys, warnKeyFor
} from '../../library/warnStore.js';

export default {
  name: 'group:unwarn',
  commands: ['unwarn'],
  async execute(context = {}) {
    const { conn, m, text, prefix = '.' } = context;
    const reply = context.replyV1 || context.reply;
    if (!m.isGroup) return reply('Command ini hanya bisa dipakai di grup.');
    if (!context.isAdmins && !context.isCreator) return reply('Command ini khusus admin grup.');

    const targetJid = resolveTarget(m, text);
    if (!targetJid) return reply(`Tag atau reply member.\nContoh: ${prefix}unwarn @user`);

    let participant = null;
    try { participant = findParticipant((await conn.groupMetadata(m.chat)).participants || [], targetJid); } catch {}

    const warnings = readWarnings();
    const keys = findStoredKeys(warnings, participant, targetJid);
    const current = Math.max(0, ...keys.map(key => Number(warnings[key]?.count) || 0));
    const { jid, tag } = mentionFor(participant, targetJid);
    if (!current) return reply(`${tag} tidak punya peringatan.`, { mentions: [jid], includeSenderMention: false });

    const left = current - 1;
    for (const key of keys) delete warnings[key];
    if (left > 0) warnings[warnKeyFor(participant, targetJid)] = { count: left };
    saveWarnings(warnings);
    return reply(`✅ Peringatan ${tag} dikurangi: ${left}/${MAX_WARNINGS}.`, { mentions: [jid], includeSenderMention: false });
  }
};
