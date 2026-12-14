import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "owneroffmode":
{
    if (!isCreator) return replyV1(mess.owner)
    const settingName = command
    const settingLabel = {
        anticall: 'AntiCall',
        autoread: 'AutoRead',
        autotyping: 'AutoTyping',
        readsw: 'Read Status',
        autobio: 'AutoBio',
        autopromosi: 'AutoPromosi',
        owneroffmode: 'Owner Off Mode'
    }
    const label = settingLabel[settingName] || settingName
    const input = q.toLowerCase().trim()
    if (!input) {
        const status =
            global.db.settings[settingName] === true

        return replyV1(
            \`⚙️ *\${label}*\\n\\n\` +
            \`Status: \${status ? '🟢 ON' : '🔴 OFF'}\\n\\n\` +
            \`Gunakan:\\n\` +
            \`• \${prefix}\${settingName} on\\n\` +
            \`• \${prefix}\${settingName} off\`
        )
    }
    if (input === 'on') {
        global.db.settings[settingName] = true
        return replyV1(
            \`✅ *\${label} AKTIF*\\n\\n\` +
            \`\${label} berhasil diaktifkan.\`
        )
    }
    if (input === 'off') {
        global.db.settings[settingName] = false
        return replyV1(
            \`🔴 *\${label} DIMATIKAN*\\n\\n\` +
            \`\${label} berhasil dinonaktifkan.\`
        )
    }
    return replyV1(
        \`❌ Format salah.\\n\\n\` +
        \`Gunakan:\\n\` +
        \`• \${prefix}\${settingName} on\\n\` +
        \`• \${prefix}\${settingName} off\\n\` +
        \`• \${prefix}\${settingName}\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:owneroffmode",
  commands: ["owneroffmode"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
