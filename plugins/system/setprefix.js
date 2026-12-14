import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "setprefix":
{
    if (!m.isGroup) return replyV1(mess.group)
    if (!isAdmins && !isCreator) return replyV1(mess.admin)
    const newPrefix = String(args[0] || '').trim()
    if (!newPrefix || newPrefix.length > 3 || /\\s/.test(newPrefix)) {
        return replyV1(\`❌ Prefix harus 1-3 karakter tanpa spasi.\\nContoh: \${prefix}setprefix !\`)
    }
    if (!global.db.groups[m.chat]) global.db.groups[m.chat] = {}
    global.db.groups[m.chat].prefix = newPrefix
    return replyV1(\`✅ Prefix grup berhasil diubah menjadi: *\${newPrefix}*\\nGunakan \${newPrefix}menu untuk mencoba.\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:setprefix",
  commands: ["setprefix"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
