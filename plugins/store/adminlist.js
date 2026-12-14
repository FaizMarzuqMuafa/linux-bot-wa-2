import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "adminlist":
{
    if (!m.isGroup) return replyV1(mess.group)
    const meta = groupMetadata || m.metadata
    const admins = (meta?.participants || []).filter(p => p?.admin)
    if (!admins.length) return replyV1('❌ Data admin tidak ditemukan.')

    const mentions = admins.map(p => p.id || p.jid || p.phoneNumber || p.lid).filter(Boolean)
    const textAdmin = admins.map((p, i) => {
        const jid = p.id || p.jid || p.phoneNumber || p.lid
        return \`\${i + 1}. @\${String(jid).split('@')[0]}\${p.admin === 'superadmin' ? ' 👑' : ' 🛡️'}\`
    }).join('\\n')

    return replyV1(
        \`🛡️ *DAFTAR ADMIN*\\n━━━━━━━━━━━━━━━━━━\\n\${textAdmin}\`,
        { mentions }
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:adminlist",
  commands: ["adminlist"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
