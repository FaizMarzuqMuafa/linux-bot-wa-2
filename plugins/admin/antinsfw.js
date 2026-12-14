import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "antinsfw":
{
    if (!m.isGroup) return replyV1(mess.group)
    if (!isAdmins && !isCreator) return replyV1(mess.admin)
    if (!global.db.groups) global.db.groups = {}
    const group = global.db.groups[m.chat] ||= {}
    const option = String(args[0] || 'status').toLowerCase()
    if (!['on', 'off', 'status'].includes(option)) {
        return replyV1(\`🛡️ *ANTI-NSFW*\\n\\nGunakan:\\n\${prefix}antinsfw on\\n\${prefix}antinsfw off\\n\${prefix}antinsfw status\\n\\nPemindaian memerlukan environment NSFW_CHECK_API_KEY.\`)
    }
    if (option === 'on' && !String(process.env.NSFW_CHECK_API_KEY || '').trim()) {
        return replyV1('❌ Anti-NSFW belum diaktifkan karena NSFW_CHECK_API_KEY belum diatur di environment VPS. Atur key API pemeriksa NSFW terlebih dahulu, lalu ulangi perintah.')
    }
    if (option !== 'status') {
        group.antinsfw = option === 'on'
        saveDB(global.db)
    }
    return replyV1(\`🛡️ *ANTI-NSFW \${group.antinsfw === true ? 'AKTIF' : 'NONAKTIF'}*\\n\\nStatus: \${group.antinsfw === true ? '🟢 ON' : '🔴 OFF'}\\nAPI key: \${String(process.env.NSFW_CHECK_API_KEY || '').trim() ? 'terpasang' : 'belum dipasang'}\\n\${group.antinsfw === true ? 'Media gambar/video/stiker yang didukung akan diperiksa otomatis. Akurasi API tidak selalu sempurna.' : 'Pemindaian otomatis dinonaktifkan untuk grup ini.'}\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:antinsfw",
  commands: ["antinsfw"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
