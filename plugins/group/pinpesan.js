import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "pinpesan":
{
    if (!m.isGroup) return replyV1(mess.group)
    if (!isAdmins && !isCreator) return replyV1(mess.admin)
    if (!isBotAdmins) return replyV1(mess.botAdmin)
    if (!m.quoted?.key?.id || !m.quoted?.key?.remoteJid) return replyV1(\`❌ Reply pesan yang mau dipin.\\nContoh: \${prefix}pinpesan\`)
    try {
        await relayPinInChatMessage(conn, m.chat, m.quoted.key, PIN_IN_CHAT_TYPE.PIN_FOR_ALL, 86400)
        return replyV1('📌 Permintaan pin pesan sudah dikirim ke WhatsApp untuk durasi 24 jam. Cek status di chat setelah tersinkron.')
    } catch (err) {
        console.error('[PIN ERROR]', err)
        return replyV1(\`❌ Gagal pin pesan: \${err.message || err}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:pinpesan",
  commands: ["pinpesan"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
