import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "ban":
{
  if (!isCreator) return replyV1(mess.owner, { quoted: false, includeSenderMention: false });

  const toJid = value => {
    let raw = String(value || '').trim().replace(/^@/, '');
    if (!raw) return '';
    raw = raw.replace(/:\\d+(?=@)/, '');
    if (raw.includes('@')) return raw;
    const digits = raw.replace(/\\D/g, '');
    return /^\\d{8,15}$/.test(digits) ? digits + '@s.whatsapp.net' : '';
  };
  const isPhoneJid = value => /^\\d{5,20}@(s\\.whatsapp\\.net|c\\.us)$/i.test(String(value || ''));
  const getPhoneJid = value => {
    const jid = toJid(value);
    if (isPhoneJid(jid)) return jid.replace(/@c\\.us$/i, '@s.whatsapp.net');
    return '';
  };
  const sameJid = (left, right) => {
    const a = toJid(left).toLowerCase();
    const b = toJid(right).toLowerCase();
    return Boolean(a && b && a === b);
  };
  const resolveTarget = async rawValue => {
    const originalJid = toJid(rawValue);
    if (!originalJid) return null;
    let phoneJid = getPhoneJid(originalJid);
    if (!phoneJid && /@lid$/i.test(originalJid)) {
      let participants = Array.isArray(m?.metadata?.participants) ? m.metadata.participants : [];
      if (!participants.length && String(m?.chat || '').endsWith('@g.us') && typeof conn?.groupMetadata === 'function') {
        try {
          const metadata = await conn.groupMetadata(m.chat);
          participants = Array.isArray(metadata?.participants) ? metadata.participants : [];
        } catch (error) {}
      }
      const participant = participants.find(item => [item?.id, item?.jid, item?.lid, item?.phoneNumber, item?.pn]
        .filter(Boolean).some(value => sameJid(value, originalJid)));
      if (participant) {
        for (const candidate of [participant.phoneNumber, participant.pn, participant.jid, participant.id]) {
          phoneJid = getPhoneJid(candidate);
          if (phoneJid) break;
        }
      }
      if (!phoneJid) {
        const mappings = [
          [conn?.signalRepository?.lidMapping, conn?.signalRepository?.lidMapping?.getPNForLID],
          [conn?.lidMapping, conn?.lidMapping?.getPNForLID],
          [conn, conn?.getPNForLID]
        ];
        for (const [ownerObject, mapper] of mappings) {
          if (typeof mapper !== 'function') continue;
          try {
            const mapped = await mapper.call(ownerObject, originalJid);
            const candidate = typeof mapped === 'string' ? mapped : (mapped?.jid || mapped?.phoneNumber || mapped?.pn || '');
            phoneJid = getPhoneJid(candidate);
            if (phoneJid) break;
          } catch (error) {}
        }
      }
    }
    return { storedJid: phoneJid || originalJid, mentionJid: phoneJid, originalJid };
  };
  const sendBanReply = (message, mentionJid = '') => {
    const digits = getPhoneJid(mentionJid).split('@')[0];
    const mentionOptions = {
      quoted: false,
      includeSenderMention: false,
      mentions: mentionJid ? [getPhoneJid(mentionJid)] : []
    };
    const rendered = mentionJid && digits ? String(message).replace('__BAN_TARGET__', '@' + digits) : String(message).replace('__BAN_TARGET__', 'pengguna (nomor belum terpetakan; identitas LID tetap disimpan)');
    return replyV1(rendered, mentionOptions);
  };

  let rawTarget = null;
  if (Array.isArray(m?.mentionedJid) && m.mentionedJid.length) rawTarget = m.mentionedJid[0];
  else if (m?.quoted?.sender) rawTarget = m.quoted.sender;
  else if (text && /\\d{8,15}/.test(String(text))) rawTarget = String(text).match(/\\d{8,15}/)[0];

  const target = await resolveTarget(rawTarget);
  if (!target) return sendBanReply('Mohon tag/reply user atau kirim nomor. Contoh: .ban @user atau .ban 62812xxx');

  const botIds = [botNumber, conn?.user?.id, conn?.user?.lid].map(toJid).filter(Boolean);
  if (botIds.some(value => sameJid(value, target.originalJid) || sameJid(value, target.storedJid))) {
    return sendBanReply('Tidak bisa membanned bot sendiri.');
  }

  const ownerValues = Array.isArray(owner) ? owner : [owner];
  const ownerJids = ownerValues.map(value => toJid(value)).filter(Boolean);
  if (ownerJids.some(value => sameJid(value, target.originalJid) || sameJid(value, target.storedJid))) {
    return sendBanReply('Owner tidak bisa di-ban.');
  }

  const identityAliases = [...new Set([target.storedJid, target.originalJid, target.mentionJid].filter(Boolean))];
  if (isBannedUser({ jid: target.storedJid, aliases: identityAliases })) {
    return sendBanReply('User sudah di-ban.', target.mentionJid);
  }

  let ok = false;
  try {
    ok = addBannedUser({
      jid: target.storedJid,
      aliases: identityAliases,
      bannedAt: Date.now(),
      bannedBy: String(m?.sender || 'owner'),
      reason: 'Dibanned oleh owner melalui command .ban',
      source: 'command'
    });
  } catch (error) {
    console.error('[BAN DATABASE WRITE]', error?.stack || error);
    return sendBanReply('Gagal menyimpan data banned. Database tidak dapat ditulis; periksa permission library/database/banned.json.');
  }
  if (ok) {
    await sendBanReply('⛈️ Sukses membanned __BAN_TARGET__\\nJika ingin membuka ban: .unban @user', target.mentionJid);

    try {
      const rawOwners = Array.isArray(owner) ? owner : [owner];
      const ownerJid = rawOwners.map(value => toJid(value)).find(value => isPhoneJid(value));
      if (ownerJid && typeof conn?.sendMessage === 'function') {
        await conn.sendMessage(ownerJid, {
          text: 'User dibanned: ' + target.storedJid + '\\nBy: ' + String(m?.sender || 'unknown')
        }).catch(error => console.warn('[BAN OWNER NOTICE]', error?.message || error));
      }
    } catch (error) {
      console.warn('[BAN OWNER NOTICE]', error?.message || error);
    }
  } else {
    return sendBanReply('Gagal menyimpan data banned. Cek permission file.');
  }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:ban",
  commands: ["ban"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
