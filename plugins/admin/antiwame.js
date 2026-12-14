import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "antiwame":
{
    if (!m.isGroup) return replyV1(mess.group)
    if (!isAdmins && !isCreator) return replyV1(mess.admin)
    if (!isBotAdmins) return replyV1(mess.botAdmin)
    if (!antiLinkSpecial[m.chat]) {
        antiLinkSpecial[m.chat] = {
            antilinkig: false,
            antilinktele: false,
            antiwame: false
        }
    }
    const status = q.toLowerCase().trim()
    if (status === 'on') {
        antiLinkSpecial[m.chat].antiwame = true
        saveAntiLinkSpecial()
        return replyV1('✅ *Anti Wame berhasil diaktifkan!*')
    }
    if (status === 'off') {
        antiLinkSpecial[m.chat].antiwame = false
        saveAntiLinkSpecial()
        return replyV1('❌ *Anti Wame berhasil dimatikan!*')
    }
    return replyV1(
        \`*ANTI WAME*\\n\\n\` +
        \`• \${prefix}antiwame on\\n\` +
        \`• \${prefix}antiwame off\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:antiwame",
  commands: ["antiwame"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
