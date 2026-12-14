import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "unlockgc":
{
    if (!m.isGroup)
        return replyV1(mess.group)
    if (!isAdmins && !isCreator)
        return replyV1(mess.admin)
    if (!isBotAdmins)
        return replyV1(mess.botAdmin)
    try {
        await conn.groupSettingUpdate(m.chat, 'unlocked')
        return replyV1(
            '🔓 GROUP UNLOCKED\\n\\n' +
            'Anggota grup kembali dapat mengubah info grup.'
        )
    } catch (err) {
        console.error('[UNLOCKGC ERROR]', err)
        return replyV1(
            '❌ Gagal membuka pengaturan grup.\\n\\n' +
            \`Error: \${err?.message || err}\`
        )
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:unlockgc",
  commands: ["unlockgc"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
