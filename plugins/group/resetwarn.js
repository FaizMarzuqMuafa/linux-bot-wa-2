import {
  readWarnings, saveWarnings, findParticipant, resolveTarget, mentionFor, findStoredKeys
} from '../../library/warnStore.js';

export default {
  name: 'group:resetwarn',
  commands: ['resetwarn'],
  async execute(context = {}) {
    const { conn, m, text, prefix = '.' } = context;
    const reply = context.replyV1 || context.reply;
    if (!m.isGroup) return reply('Command ini hanya bisa dipakai di grup.');
    if (!context.isAdmins && !context.isCreator) return reply('Command ini khusus admin grup.');

    const targetJid = resolveTarget(m, text);
    if (!targetJid) return reply(`❌ Tag atau reply member yang ingin di-reset.\nContoh: ${prefix}resetwarn @user`);

    let participant = null;
    try { participant = findParticipant((await conn.groupMetadata(m.chat)).participants || [], targetJid); } catch {}

    const warnings = readWarnings();
    for (const key of findStoredKeys(warnings, participant, targetJid)) delete warnings[key];
    saveWarnings(warnings);

    // Mention memakai JID peserta (LID/nomor) -> tampil sebagai nama, bukan angka mentah.
    const { jid, tag } = mentionFor(participant, targetJid);
    return reply(`✅ Warn ${tag} berhasil di-reset.`, { mentions: [jid], includeSenderMention: false });
  }
};
