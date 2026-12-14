import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "setdescription":
{
    if (!m.isGroup) return replyV1(mess.group)
    if (!isAdmins && !isCreator) return replyV1(mess.admin)
    if (!isBotAdmins) return replyV1(mess.botAdmin)

    const description = String(text || '').trim()
    if (!description) return replyV1(\`Contoh: \${prefix}setdesc Deskripsi grup\`)
    if (description.length > 4096) return replyV1('❌ Deskripsi grup maksimal 4096 karakter.')

    try {
        await conn.groupUpdateDescription(m.chat, description)
        return replyV1('✅ Deskripsi grup berhasil diperbarui.')
    } catch (err) {
        console.error('[GROUP SETDESC ERROR]', err)
        return replyV1(\`❌ Gagal mengubah deskripsi grup.\\n\${err?.message || err}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:setdescription",
  commands: ["setdescription"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
