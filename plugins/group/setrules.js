import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "setrules":
{
    if (!m.isGroup) return replyV1(mess.group)
    if (!isAdmins && !isCreator) return replyV1(mess.admin)

    const rules = String(text || '').trim()
    if (!rules) {
        return replyV1(
            \`Contoh:\\n\${prefix}setrules 1. Dilarang spam\\n2. Saling menghormati\\n3. Ikuti aturan grup\`
        )
    }

    if (!global.db.groups[m.chat]) global.db.groups[m.chat] = {}
    global.db.groups[m.chat].rules = rules
    return replyV1('✅ Peraturan grup berhasil disimpan.')
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:setrules",
  commands: ["setrules"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
