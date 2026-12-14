import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "legacy-del":
{
    if (!m.quoted) return replyV1("❌ Reply pesan yang ingin dihapus.")
    if (m.isGroup) {
        if (!isCreator && !isAdmins) return replyV1(mess.admin)
        if (!isBotAdmins) return replyV1(mess.botAdmin)
    } else {
        if (!isCreator) return replyV1(mess.owner)
        if (!m.quoted.fromMe) return replyV1("❌ Di chat pribadi, bot hanya bisa menghapus pesan yang dikirim bot sendiri.")
    }
    try {
        const quotedKey = m.quoted.key || {
            remoteJid: m.chat,
            fromMe: Boolean(m.quoted.fromMe),
            id: m.quoted.id,
            ...(m.isGroup ? { participant: m.quoted.sender } : {})
        }
        return await conn.sendMessage(m.chat, { delete: quotedKey })
    } catch (error) {
        console.error('[DELETE ERROR]', error?.stack || error)
        return replyV1(\`❌ Gagal menghapus pesan: \${error?.message || error}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:del",
  commands: ["legacy-del"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
