import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "unpin":
{
    if (!m.isGroup) return replyV1(mess.group)
    if (!isAdmins && !isCreator) return replyV1(mess.admin)
    if (!isBotAdmins) return replyV1(mess.botAdmin)
    if (!m.quoted?.key?.id || !m.quoted?.key?.remoteJid) return replyV1(\`❌ Reply pesan yang ingin dilepas pin-nya.\\nContoh: \${prefix}unpin\`)
    try {
        await relayPinInChatMessage(conn, m.chat, m.quoted.key, PIN_IN_CHAT_TYPE.UNPIN_FOR_ALL)
        return replyV1('📍 Permintaan lepas pin pesan sudah dikirim ke WhatsApp. Cek status di chat setelah tersinkron.')
    } catch (err) {
        console.error('[UNPIN ERROR]', err?.stack || err)
        return replyV1(\`❌ Gagal melepas pin: \${err?.message || err}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:unpin",
  commands: ["unpin"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
