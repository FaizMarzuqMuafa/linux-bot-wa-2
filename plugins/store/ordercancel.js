import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "ordercancel":
{
    const ref = String(args[0] || '').trim()
    if (!ref) return replyV1(\`Contoh: \${prefix}ordercancel ORDXXXX\`)
    try {
        const before = storeService.getOrder(ref)
        if (!before) return replyV1('❌ Order tidak ditemukan.')
        if (before.jid !== m.sender && !isOwner) return replyV1('❌ Order ini bukan milik kamu.')
        const order = await storeService.cancelOrder(ref, m.sender)
        const payment = order.paymentRef ? depositService.get(order.paymentRef) : null
        const cleanup = await deleteStoredQrMessages(payment, order.paymentRef || ref)
        return replyV1(
            \`╭─〔 ❌ ORDER DIBATALKAN 〕
\` +
            \`│ 🧾 Referensi: \${order.ref}
\` +
            \`│ 📦 Produk: \${order.productName}
\` +
            \`│ 💰 Total: Rp\${storeService.formatMoney(order.price)}
\` +
            \`│ 📌 Status: CANCELED
\` +
            \`╰────────────────

\` +
            \`Reservasi stok telah dilepas. \${cleanup.failed ? '⚠️ Penghapusan QRIS tidak dapat dikonfirmasi sepenuhnya; jangan gunakan QR lama dan hubungi owner jika pesan masih terlihat.' : \`✅ Pesan QRIS/control berhasil dihapus (\${cleanup.deleted} pesan).\`} Bila gateway melaporkan pembayaran terlambat setelah pembatalan, nominal akan diamankan ke saldo bot, bukan membuat order baru.\`
        )
    } catch (error) {
        return replyV1(\`❌ Order tidak dapat dibatalkan: \${error?.message || error}

Jika pembayaran sudah masuk atau statusnya belum pasti, gunakan \${prefix}orderstatus \${ref} dan jangan membuat order duplikat.\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:ordercancel",
  commands: ["ordercancel"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
