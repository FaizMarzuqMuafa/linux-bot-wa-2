import {
  MAX_WARNINGS, readWarnings, findParticipant, resolveTarget, mentionFor, findStoredKeys
} from '../../library/warnStore.js';

export default {
  name: 'group:cekwarn',
  commands: ['cekwarn'],
  async execute(context = {}) {
    const { conn, m, text } = context;
    const reply = context.replyV1 || context.reply;
    if (!m.isGroup) return reply('Command ini hanya bisa dipakai di grup.');

    const targetJid = resolveTarget(m, text) || m.sender;
    let participant = null;
    try { participant = findParticipant((await conn.groupMetadata(m.chat)).participants || [], targetJid); } catch {}

    const warnings = readWarnings();
    const keys = findStoredKeys(warnings, participant, targetJid);
    const count = Math.max(0, ...keys.map(key => Number(warnings[key]?.count) || 0));
    const { jid, tag } = mentionFor(participant, targetJid);
    return reply(
      count ? `⚠️ Peringatan ${tag}: *${count}/${MAX_WARNINGS}*` : `✅ ${tag} tidak punya peringatan.`,
      { mentions: [jid], includeSenderMention: false }
    );
  }
};
