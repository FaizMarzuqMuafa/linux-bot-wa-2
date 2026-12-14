import {
  MAX_WARNINGS, readWarnings, saveWarnings, stripDevice, participantIds, findParticipant,
  resolveTarget, mentionFor, warnKeyFor, findStoredKeys
} from '../../library/warnStore.js';

async function removeFromGroup(conn, chat, participant) {
  const targetJid = participant.id || participant.jid;
  if (participant.admin === 'superadmin') {
    return { removed: false, reason: 'Target adalah pembuat grup, tidak bisa dikeluarkan bot.' };
  }
  if (participant.admin === 'admin') {
    await conn.groupParticipantsUpdate(chat, [targetJid], 'demote');
  }
  await conn.groupParticipantsUpdate(chat, [targetJid], 'remove');
  return { removed: true };
}

export default {
  name: 'group:warn',
  commands: ['warn'],
  async execute(context = {}) {
    const { conn, m, text, prefix = '.' } = context;
    const reply = context.replyV1 || context.reply;
    const isStaff = Boolean(context.isAdmins || context.isCreator);

    if (!m.isGroup) return reply('Command ini hanya bisa dipakai di grup.');
    if (!isStaff) return reply('Command ini khusus admin grup.');

    const targetJid = resolveTarget(m, text);
    if (!targetJid) return reply(`Tag, reply, atau tulis nomor member.\nContoh: ${prefix}warn @user`);

    const metadata = await conn.groupMetadata(m.chat);
    const participants = metadata.participants || [];
    const targetParticipant = findParticipant(participants, targetJid);
    if (!targetParticipant) return reply('Target tidak ditemukan di grup ini.');

    const botIds = [conn.user?.id, conn.user?.lid].filter(Boolean).map(stripDevice);
    const isBotTarget = participantIds(targetParticipant).some(id => botIds.includes(id));
    if (isBotTarget) return reply('Bot tidak bisa diberi peringatan.');

    // Admin juga boleh diberi peringatan.
    const warnKey = warnKeyFor(targetParticipant, targetJid);
    const warnings = readWarnings();
    const oldKeys = findStoredKeys(warnings, targetParticipant, targetJid).filter(key => key !== warnKey);
    const current = Math.max(Number(warnings[warnKey]?.count) || 0, ...oldKeys.map(key => Number(warnings[key]?.count) || 0));
    for (const key of oldKeys) delete warnings[key];
    const next = current + 1;
    warnings[warnKey] = { count: next };
    saveWarnings(warnings);

    const { jid, tag } = mentionFor(targetParticipant, targetJid);
    const roleLabel = targetParticipant.admin ? 'admin' : 'member';
    await reply(
      `⚠️ *Peringatan ${next}/${MAX_WARNINGS}*\n\n${tag} (${roleLabel}) melanggar aturan grup.\n\nSetelah ${MAX_WARNINGS} peringatan, target dikeluarkan.`,
      { mentions: [jid], includeSenderMention: false }
    );

    if (next < MAX_WARNINGS) return true;

    const botParticipant = participants.find(participant => participantIds(participant).some(id => botIds.includes(id)));
    if (!botParticipant?.admin) {
      return reply('Peringatan sudah 3/3, tapi bot bukan admin sehingga tidak bisa mengeluarkan target.');
    }

    try {
      const result = await removeFromGroup(conn, m.chat, targetParticipant);
      if (!result.removed) return reply(result.reason);
      warnings[warnKey] = { count: 0 };
      saveWarnings(warnings);
    } catch (error) {
      return reply(`Gagal mengeluarkan target: ${error?.message || error}`);
    }
    return true;
  }
};
