import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "cpbatal":
{
    if (m.isGroup) return replyV1('🔒 Draft convert pulsa hanya dapat dibatalkan melalui chat pribadi bot.')
    const session = convertPulsaSessionForCurrentUser()
    if (!session) return replyV1('Tidak ada draft convert pulsa yang aktif.')
    if (session.requestedAt || session.localRef) {
        const transaction = session.localRef ? convertPulsaService.findOrder(session.localRef) : null
        return replyV1(\`⚠️ Permintaan order sudah pernah dimulai dan tidak bisa dibatalkan otomatis di bot. \${transaction ? \`Referensi: \${transaction.ref}. Status: \${convertPulsaStatusLabel(transaction.status)}.\` : ''}\\nJangan kirim pulsa sebelum ada instruksi provider. Cek referensi atau hubungi owner untuk rekonsiliasi.\`)
    }
    convertPulsaService.clearSession('whatsapp', m.sender)
    return replyV1('✅ Draft convert pulsa dibatalkan. Tidak ada pesanan provider yang dibuat dan tidak ada saldo/pulsa yang diproses.')
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:cpbatal",
  commands: ["cpbatal"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
