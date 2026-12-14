import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "lockgc":
{
    if (!m.isGroup)
        return replyV1(mess.group)
    if (!isAdmins && !isCreator)
        return replyV1(mess.admin)
    if (!isBotAdmins)
        return replyV1(mess.botAdmin)
    try {
        await conn.groupSettingUpdate(m.chat, 'locked')
        return replyV1(
            '🔒 GROUP LOCKED\\n\\n' +
            'Pengaturan info grup sekarang hanya dapat diubah oleh admin.'
        )
    } catch (err) {
        console.error('[LOCKGC ERROR]', err)
        return replyV1(
            '❌ Gagal mengunci pengaturan grup.\\n\\n' +
            \`Error: \${err?.message || err}\`
        )
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:lockgc",
  commands: ["lockgc"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
