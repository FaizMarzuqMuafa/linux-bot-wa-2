import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "autoazan":
{
    if (!m.isGroup) return replyV1(mess.group)
    if (!isAdmins && !isCreator) return replyV1(mess.admin)
    if (!isBotAdmins) return replyV1(mess.botAdmin)

    if (!global.db.groups[m.chat]) global.db.groups[m.chat] = {}
    const mode = String(args[0] || '').toLowerCase()

    if (mode === 'on') {
        global.db.groups[m.chat].autoshola = true
        const cfg = global.autoSholatConfig || {}
        return replyV1(
            \`✅ AUTO ADZAN / AUTO SHOLAT AKTIF\\n\\n\` +
            \`Jadwal harian diambil otomatis untuk \${cfg.citySearch || 'JAKARTA PUSAT'} (\${cfg.timezone || 'Asia/Jakarta'}).\\n\` +
            \`Saat waktu sholat tiba, bot akan mengirim audio adzan, menutup grup selama 5 menit, lalu membukanya kembali.\\n\\n\` +
            \`Pastikan bot tetap menjadi admin grup dan VPS memiliki koneksi internet.\`
        )
    }

    if (mode === 'off') {
        global.db.groups[m.chat].autoshola = false
        return replyV1('❌ Auto Adzan / Auto Sholat grup ini berhasil dimatikan.')
    }

    return replyV1(
        \`Penggunaan:\\n\${prefix}autoshola on\\n\${prefix}autoshola off\\n\\nAlias:\\n\${prefix}autoadzan on\\n\${prefix}autoadzan off\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:autoazan",
  commands: ["autoazan"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
