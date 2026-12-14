import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "getpp":
{
  const quotedTarget = m?.quoted?.sender || m?.quoted?.participant || null;
  const mentionedTarget = Array.isArray(m?.mentionedJid)
    ? m.mentionedJid.find((jid) => typeof jid === 'string' && jid.includes('@'))
    : null;
  const inputNumber = String(text || '').replace(/\\D/g, '');

  let target = quotedTarget || mentionedTarget || (inputNumber ? inputNumber + '@s.whatsapp.net' : null);
  if (typeof target !== 'string' || !target.includes('@')) {
    return replyV1('Tag pengguna, balas pesan pengguna, atau masukkan nomor WhatsApp.\\nContoh: .getpp 628xxxxxxxxxx');
  }

  const targetNumber = target.split('@')[0].split(':')[0];
  let ppUrl;
  try {
    ppUrl = await conn.profilePictureUrl(target, 'image');
  } catch (error) {
    ppUrl = null;
  }

  if (typeof ppUrl !== 'string' || !(ppUrl.startsWith('https://') || ppUrl.startsWith('http://'))) {
    return conn.sendMessage(m.chat, {
      text: '❌ Foto profil @' + targetNumber + ' tidak tersedia atau disembunyikan.',
      mentions: [target]
    }, { quoted: m });
  }

  return conn.sendMessage(m.chat, {
    image: { url: ppUrl },
    caption: '✅ Foto profil @' + targetNumber,
    mentions: [target]
  }, { quoted: m });
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:getpp",
  commands: ["getpp"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
