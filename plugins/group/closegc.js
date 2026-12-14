import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "closegc":
{
    if (!m.isGroup) return replyV1(mess.group)
    if (!isAdmins && !isCreator) return replyV1(mess.admin)
    if (!isBotAdmins) return replyV1(mess.botAdmin)

    const shouldOpen = /^(open|opengc)$/i.test(command)
    const announce = Boolean((groupMetadata || m.metadata)?.announce)

    if (shouldOpen) {
        if (!announce) return replyV1('ℹ️ Grup sudah dalam mode semua member bisa chat.')
        try {
            await conn.groupSettingUpdate(m.chat, 'not_announcement')
            return replyV1('✅ Grup dibuka. Semua member dapat mengirim pesan.')
        } catch (err) {
            console.error('[OPEN GROUP ERROR]', err)
            return replyV1(\`❌ Gagal membuka grup.
\${err?.message || err}\`)
        }
    }

    if (announce) return replyV1('ℹ️ Grup sudah dalam mode admin only.')
    try {
        await conn.groupSettingUpdate(m.chat, 'announcement')
        return replyV1('🔒 Grup ditutup. Hanya admin yang dapat mengirim pesan.')
    } catch (err) {
        console.error('[CLOSE GROUP ERROR]', err)
        return replyV1(\`❌ Gagal menutup grup.
\${err?.message || err}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:closegc",
  commands: ["closegc"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
