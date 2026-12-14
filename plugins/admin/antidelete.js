import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "antidelete":
{
    const args = (text || '').trim().toLowerCase()
    const isPrivate = !m.isGroup
    const allowedPrivate = antideleteModule.default.isPrivateAllowed(m.chat)

    if (isPrivate) {
        if (!allowedPrivate) {
            return replyV1('❌ Anti Delete chat pribadi hanya tersedia untuk user yang terdaftar di pengaturan.')
        }

        if (!['on', 'off', 'status'].includes(args)) {
            return replyV1(
\`🗑️ ANTI DELETE PRIVATE\\n\\n\` +
\`Gunakan:\\n\` +
\`• \${prefix}antidelete on\\n\` +
\`• \${prefix}antidelete off\\n\` +
\`• \${prefix}antidelete status\`
            )
        }

        global.db.privateAntiDelete ??= {}
        if (args === 'status') {
            return replyV1(
                \`🗑️ ANTI DELETE PRIVATE\\n\\nStatus: \${global.db.privateAntiDelete[m.chat] === true ? '🟢 ON' : '🔴 OFF'}\`
            )
        }

        global.db.privateAntiDelete[m.chat] = args === 'on'
        if (args === 'off') antideleteModule.default.clearChat(m.chat)
        return replyV1(
            args === 'on'
                ? '✅ Anti Delete private berhasil diaktifkan untuk chat ini.'
                : '🔴 Anti Delete private berhasil dimatikan dan cache chat ini dibersihkan.'
        )
    }

    if (!isAdmins && !isCreator) return replyV1(mess.admin)

    if (!['on', 'off', 'status'].includes(args)) {
        return replyV1(
\`🗑️ ANTI DELETE GROUP\\n\\n\` +
\`Gunakan:\\n\` +
\`• \${prefix}antidelete on\\n\` +
\`• \${prefix}antidelete off\\n\` +
\`• \${prefix}antidelete status\`
        )
    }

    global.db.groups[m.chat] ??= {}
    if (args === 'status') {
        return replyV1(
            \`🗑️ ANTI DELETE GROUP\\n\\nStatus: \${global.db.groups[m.chat].antidelete === true ? '🟢 ON' : '🔴 OFF'}\`
        )
    }

    global.db.groups[m.chat].antidelete = args === 'on'
    if (args === 'off') antideleteModule.default.clearChat(m.chat)
    return replyV1(
        args === 'on'
            ? '✅ Anti Delete diaktifkan khusus untuk grup ini (grup lain tidak terpengaruh).'
            : '🔴 Anti Delete dimatikan untuk grup ini dan cache grup ini dibersihkan.'
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:antidelete",
  commands: ["antidelete"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
