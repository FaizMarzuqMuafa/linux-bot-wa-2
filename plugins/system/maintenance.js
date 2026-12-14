import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "maintenance":
{
    if (!isCreator) return replyV1(mess.owner)
    const input = q.toLowerCase().trim()
    if (!input || input === 'status') {
        const status = global.db.settings.maintenance === true
        return replyV1(
            \`🛠️ *STATUS MAINTENANCE*\\n\\n\` +
            \`Status: \${status ? '🟢 AKTIF' : '🔴 NONAKTIF'}\\n\\n\` +
            \`Gunakan:\\n• \${prefix}maintenance on\\n• \${prefix}maintenance off\\n• \${prefix}maintenance status\`
        )
    }
    if (input === 'on') {
        global.db.settings.maintenance = true
        saveDB(global.db)
        return replyV1('🛠️ *MAINTENANCE DIAKTIFKAN*\\n\\nSeluruh fitur bot untuk pengguna biasa dihentikan sementara. Owner tetap dapat mengelola bot.')
    }
    if (input === 'off') {
        global.db.settings.maintenance = false
        saveDB(global.db)
        return replyV1('✅ *MAINTENANCE DINONAKTIFKAN*\\n\\nBot kembali menerima pesan dan command pengguna.')
    }
    if (input === 'toggle') {
        global.db.settings.maintenance = !Boolean(global.db.settings.maintenance)
        saveDB(global.db)
        return replyV1(\`🛠️ Maintenance sekarang *\${global.db.settings.maintenance ? 'AKTIF' : 'NONAKTIF'}*.\`)
    }
    return replyV1(\`❌ Gunakan \${prefix}maintenance on, \${prefix}maintenance off, atau \${prefix}maintenance status\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:maintenance",
  commands: ["maintenance"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
