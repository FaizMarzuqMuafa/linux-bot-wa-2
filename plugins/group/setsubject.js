import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "setsubject":
{
    if (!m.isGroup) return replyV1(mess.group)
    if (!isAdmins && !isCreator) return replyV1(mess.admin)
    if (!isBotAdmins) return replyV1(mess.botAdmin)

    const subject = String(text || '').trim()
    if (!subject) return replyV1(\`Contoh: \${prefix}setname Nama Grup Baru\`)
    if (subject.length > 100) return replyV1('❌ Nama grup maksimal 100 karakter.')

    try {
        await conn.groupUpdateSubject(m.chat, subject)
        return replyV1(\`✅ Nama grup berhasil diubah menjadi:\\n*\${subject}*\`)
    } catch (err) {
        console.error('[GROUP SETNAME ERROR]', err)
        return replyV1(\`❌ Gagal mengubah nama grup.\\n\${err?.message || err}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:setsubject",
  commands: ["setsubject"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
