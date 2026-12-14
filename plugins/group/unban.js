import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "unban":
{
  if (!isCreator) return replyV1(mess.owner, { quoted: false, includeSenderMention: false });

  const toJid = value => {
    let raw = String(value || '').trim().replace(/^@/, '').replace(/:\\d+(?=@)/, '');
    if (!raw) return '';
    if (raw.includes('@')) return raw.toLowerCase();
    const digits = raw.replace(/\\D/g, '');
    return /^\\d{5,20}$/.test(digits) ? digits + '@s.whatsapp.net' : '';
  };
  const sameJid = (left, right) => {
    const a = toJid(left);
    const b = toJid(right);
    return Boolean(a && b && a === b);
  };
  const candidates = [];
  const addCandidate = value => {
    const jid = toJid(value);
    if (jid && !candidates.includes(jid)) candidates.push(jid);
  };

  let rawTarget = null;
  if (Array.isArray(m?.mentionedJid) && m.mentionedJid.length) rawTarget = m.mentionedJid[0];
  else if (m?.quoted?.sender) rawTarget = m.quoted.sender;
  else if (text) {
    const jidMatch = String(text).match(/[0-9]{5,20}@(s\\.whatsapp\\.net|c\\.us|lid)/i);
    const numberMatch = String(text).match(/\\d{5,20}/);
    rawTarget = jidMatch?.[0] || numberMatch?.[0] || null;
  }

  const requestedJid = toJid(rawTarget);
  if (!requestedJid) {
    return replyV1('⚠️ *FORMAT UNBAN*\\n\\nTag/reply user yang pernah diban atau masukkan nomor WhatsApp.\\nContoh: ' + prefix + 'unban @user');
  }
  addCandidate(requestedJid);

  if (/@lid$/i.test(requestedJid)) {
    let participants = Array.isArray(m?.metadata?.participants) ? m.metadata.participants : [];
    if (!participants.length && String(m?.chat || '').endsWith('@g.us') && typeof conn?.groupMetadata === 'function') {
      try {
        const metadata = await conn.groupMetadata(m.chat);
        participants = Array.isArray(metadata?.participants) ? metadata.participants : [];
      } catch (error) {}
    }
    const participant = participants.find(item => [item?.id, item?.jid, item?.lid, item?.phoneNumber, item?.pn]
      .filter(Boolean).some(value => sameJid(value, requestedJid)));
    if (participant) {
      for (const value of [participant.phoneNumber, participant.pn, participant.jid, participant.id, participant.lid]) addCandidate(value);
    }
    const mappings = [
      [conn?.signalRepository?.lidMapping, conn?.signalRepository?.lidMapping?.getPNForLID],
      [conn?.lidMapping, conn?.lidMapping?.getPNForLID],
      [conn, conn?.getPNForLID]
    ];
    for (const [ownerObject, mapper] of mappings) {
      if (typeof mapper !== 'function') continue;
      try {
        const mapped = await mapper.call(ownerObject, requestedJid);
        addCandidate(typeof mapped === 'string' ? mapped : (mapped?.jid || mapped?.phoneNumber || mapped?.pn || ''));
      } catch (error) {}
    }
  } else if (/@(?:s\\.whatsapp\\.net|c\\.us)$/i.test(requestedJid)) {
    addCandidate(requestedJid.replace(/@c\\.us$/i, '@s.whatsapp.net'));
    addCandidate(requestedJid.replace(/@s\\.whatsapp\\.net$/i, '@c.us'));
  }

  let exists = false;
  let removed = false;
  try {
    exists = isBannedUser({ jid: requestedJid, aliases: candidates });
    if (!exists) {
      return replyV1('ℹ️ *USER TIDAK ADA DI DAFTAR BAN*\\nTidak ditemukan catatan ban yang cocok dengan identitas user tersebut.');
    }
    removed = removeBannedUser(candidates);
  } catch (error) {
    console.error('[UNBAN DATABASE ERROR]', error?.stack || error);
    return replyV1('❌ *UNBAN GAGAL*\\nDatabase banned tidak dapat dibaca atau ditulis. Periksa library/database/banned.json.');
  }

  if (!removed) {
    return replyV1('❌ *UNBAN GAGAL*\\nCatatan ban ditemukan, tetapi tidak berhasil dihapus dari database.');
  }

  const mentionJid = candidates.find(value => /@(s\\.whatsapp\\.net|c\\.us)$/i.test(value)) || requestedJid;
  const mentionText = '@' + mentionJid.split('@')[0];
  return replyV1(
    '✅ *UNBAN BERHASIL*\\n\\n' +
    '👤 Member: ' + mentionText + '\\n' +
    '🔓 Status: Catatan ban berhasil dihapus dari database.',
    { quoted: false, includeSenderMention: false, mentions: [mentionJid] }
  );
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:unban",
  commands: ["unban"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
