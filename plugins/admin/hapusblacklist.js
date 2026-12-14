import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "hapusblacklist":
{
    if (!m.isGroup)
        return replyV1(mess.group)

    if (!isAdmins && !isCreator)
        return replyV1(mess.admin)

    let target

    if (m.mentionedJid?.length) {
        target = m.mentionedJid[0]
    } else if (m.quoted?.sender) {
        target = m.quoted.sender
    } else if (text) {
        const number = text.replace(/\\D/g, '')

        if (!number)
            return replyV1(\`Contoh: \${prefix}\${command} 628123456789\`)

        target = number + '@s.whatsapp.net'
    } else {
        return replyV1(
            \`Reply/tag user yang ingin dihapus dari blacklist.\\n\\n\` +
            \`Contoh: \${prefix}\${command} @user\`
        )
    }

    target = target.replace(/:\\d+(?=@)/, '')

    if (!global.db.blacklist)
        global.db.blacklist = {}

    if (!global.db.blacklist[target]) {
        return replyV1(
            \`❌ @\${target.split('@')[0]} tidak ada di blacklist.\`,
            { mentions: [target] }
        )
    }

    delete global.db.blacklist[target]

    return replyV1(
        \`✅ @\${target.split('@')[0]} berhasil dihapus dari blacklist.\`,
        { mentions: [target] }
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:hapusblacklist",
  commands: ["hapusblacklist"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
