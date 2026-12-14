import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "ginfo":
{
    if (!m.isGroup) return replyV1(mess.group)
    const meta = groupMetadata || m.metadata
    if (!meta) return replyV1('❌ Metadata grup belum tersedia, coba lagi.')

    const participants = Array.isArray(meta.participants) ? meta.participants : []
    const admins = participants.filter(p => p?.admin)
    const nonAdmins = Math.max(0, participants.length - admins.length)
    const created = meta.creation
        ? new Date(Number(meta.creation) * 1000).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) + ' WIB'
        : '-'

    return replyV1(
        \`👥 *GROUP INFO*\\n\` +
        \`━━━━━━━━━━━━━━━━━━\\n\` +
        \`🏷️ Nama: *\${meta.subject || '-'}*\\n\` +
        \`🆔 ID: \\\`\${meta.id || m.chat}\\\`\\n\` +
        \`👤 Member: *\${participants.length}*\\n\` +
        \`🛡️ Admin: *\${admins.length}*\\n\` +
        \`👥 Member biasa: *\${nonAdmins}*\\n\` +
        \`🔒 Mode chat: *\${meta.announce ? 'Admin only' : 'Semua member'}*\\n\` +
        \`✏️ Edit info: *\${meta.restrict ? 'Admin only' : 'Semua member'}*\\n\` +
        \`📅 Dibuat: *\${created}*\\n\` +
        \`📝 Deskripsi: \${meta.desc || '-'}\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:ginfo",
  commands: ["ginfo"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
