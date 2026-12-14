import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "autostickergc":
{
    if (!m.isGroup) return replyV1(mess.group)
    if (!isAdmins && !isCreator) return replyV1(mess.admin)
    if (!global.db.groups) global.db.groups = {}
    const group = global.db.groups[m.chat] ||= {}
    const option = String(args[0] || 'status').toLowerCase()
    if (!['on', 'off', 'status'].includes(option)) {
        return replyV1(\`🤖 *AUTO STICKER GROUP*\\n\\n\${prefix}autostickergc on\\n\${prefix}autostickergc off\\n\${prefix}autostickergc status\\n\\nFoto/video baru akan dibuat menjadi stiker otomatis; video dibatasi maksimal 10 detik dan media 20 MB.\`)
    }
    if (option !== 'status') {
        group.autostickergc = option === 'on'
        saveDB(global.db)
    }
    return replyV1(\`🤖 *AUTO STICKER GROUP*\\n\\nStatus: \${group.autostickergc === true ? '🟢 ON' : '🔴 OFF'}\\nMedia: foto dan video hingga 10 detik\\nBatas ukuran: 20 MB\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:autostickergc",
  commands: ["autostickergc"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
