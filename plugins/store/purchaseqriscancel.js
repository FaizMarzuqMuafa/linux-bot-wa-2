import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "purchaseqriscancel":
{
    const token = String(args[0] || '').trim().toUpperCase()
    if (!token) return replyV1(\`Contoh: \${prefix}purchaseqriscancel TOKEN_ORDER\`)
    try {
        const result = await purchasePayment.cancelQrPayment(token, m.sender)
        const cleanup = await deleteStoredQrMessages(result.payment, result.payment?.merchantRef || '')
        return replyV1(
            \`╭─〔 ❌ PEMBELIAN QRIS DIBATALKAN 〕\\n\` +
            \`│ Token: \${result.intent.token}\\n\` +
            \`│ Invoice: \${result.payment?.merchantRef || '-'}\\n\` +
            \`│ Status: CANCELED\\n\` +
            \`╰────────────────\\n\\n\` +
            \`\${cleanup.failed ? '⚠️ Penghapusan QRIS tidak bisa dikonfirmasi sepenuhnya. Jangan gunakan QR lama; hubungi owner jika pesan masih terlihat.' : \`✅ Pesan QRIS/control berhasil dihapus (\${cleanup.deleted} pesan).\`} Jika gateway melaporkan pembayaran terlambat, nominal akan diamankan ke saldo bot dan produk tidak akan dibuat otomatis.\`
        )
    } catch (error) {
        return replyV1(\`❌ Order QRIS tidak dapat dibatalkan: \${error?.message || error}\\n\\nGunakan \${prefix}purchaseqrisstatus untuk mengecek status invoice dan jangan membuat order duplikat.\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:purchaseqriscancel",
  commands: ["purchaseqriscancel"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
