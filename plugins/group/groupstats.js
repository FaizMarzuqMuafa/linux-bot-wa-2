import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "groupstats":
{
    if (!m.isGroup) return replyV1(mess.group)
    const meta = groupMetadata || m.metadata
    const participants = meta?.participants || []
    const admins = participants.filter(p => p?.admin)
    const groupDb = global.db?.groups?.[m.chat] || {}
    const inactive = groupDb.inactive && typeof groupDb.inactive === 'object'
        ? Object.keys(groupDb.inactive).length
        : 0

    return replyV1(
        \`📊 *GROUP STATS*\\n\` +
        \`━━━━━━━━━━━━━━━━━━\\n\` +
        \`👥 Total member: *\${participants.length}*\\n\` +
        \`🛡️ Admin: *\${admins.length}*\\n\` +
        \`😴 Member terdeteksi inactive: *\${inactive}*\\n\` +
        \`🔗 Anti-link: *\${groupDb.antilink ? 'ON' : 'OFF'}*\\n\` +
        \`👋 Welcome: *\${groupDb.welcome ? 'ON' : 'OFF'}*\\n\` +
        \`🔇 Mute bot: *\${groupDb.mute ? 'ON' : 'OFF'}*\\n\` +
        \`📜 Rules: *\${groupDb.rules ? 'SET' : 'EMPTY'}*\\n\` +
        \`⌨️ Prefix: *\${groupDb.prefix || '.'}*\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:groupstats",
  commands: ["groupstats"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
