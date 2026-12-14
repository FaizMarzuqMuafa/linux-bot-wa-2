import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "antilinktele":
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
        antiLinkSpecial[m.chat].antilinktele = true
        saveAntiLinkSpecial()
        return replyV1('✅ *Antilink Telegram berhasil diaktifkan!*')
    }
    if (status === 'off') {
        antiLinkSpecial[m.chat].antilinktele = false
        saveAntiLinkSpecial()
        return replyV1('❌ *Antilink Telegram berhasil dimatikan!*')
    }
    return replyV1(
        \`*ANTI LINK TELEGRAM*\\n\\n\` +
        \`• \${prefix}antilinktele on\\n\` +
        \`• \${prefix}antilinktele off\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:antilinktele",
  commands: ["antilinktele"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
