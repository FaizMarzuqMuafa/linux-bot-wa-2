import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "antilinkig":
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
        antiLinkSpecial[m.chat].antilinkig = true
        saveAntiLinkSpecial()
        return replyV1('✅ *Antilink IG berhasil diaktifkan!*')
    }
    if (status === 'off') {
        antiLinkSpecial[m.chat].antilinkig = false
        saveAntiLinkSpecial()
        return replyV1('❌ *Antilink IG berhasil dimatikan!*')
    }
    return replyV1(
        \`*ANTI LINK IG*\\n\\n\` +
        \`• \${prefix}antilinkig on\\n\` +
        \`• \${prefix}antilinkig off\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:antilinkig",
  commands: ["antilinkig"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
