import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "orderqris":
{
    const ref = String(args[0] || '').trim().toUpperCase()
    if (!ref) return replyV1(\`Contoh: \${prefix}orderqr ORDXXXX\\nPerintah ini menampilkan ulang invoice yang sama; tidak membuat order atau tagihan baru.\`)
    try {
        let order = storeService.getOrder(ref)
        if (!order) return replyV1('❌ Order Store tidak ditemukan.')
        if (order.jid !== m.sender && !isOwner) return replyV1('❌ Order ini bukan milik akun kamu.')
        if (!order.paymentRef) return replyV1('❌ Referensi pembayaran belum tercatat pada order ini. Hubungi owner untuk pemeriksaan; jangan membuat order baru.')
        if (['CANCELED', 'CANCELLED', 'PAYMENT_FAILED', 'FAILED', 'EXPIRED', 'DONE', 'PROCESSING', 'PAID_WAITING_FULFILLMENT'].includes(String(order.status || '').toUpperCase()) || ['CANCELED', 'CANCELLED', 'PAID', 'SUCCESS', 'SETTLED', 'FAILED', 'EXPIRED', 'REFUNDED'].includes(String(order.paymentStatus || '').toUpperCase())) {
            return replyV1(\`⚠️ Order \${order.ref} sudah berstatus \${order.paymentStatus || order.status}. QR tidak dikirim ulang agar tidak terjadi pembayaran ganda. Gunakan \${prefix}orderstatus \${ref} untuk melihat status terbaru.\`)
        }

        await sendPaymentProgressNotice(\`⏳ Memeriksa invoice Store \${ref} pada gateway sebelum menampilkan ulang QRIS...\`)
        const payment = await depositService.check(order.paymentRef)
        order = storeService.getOrder(ref) || order
        const paymentStatus = String(payment.status || order.paymentStatus || '').toUpperCase()
        if (['PAID', 'SUCCESS', 'SETTLED'].includes(paymentStatus) || ['PAID', 'DONE', 'PROCESSING', 'PAID_WAITING_FULFILLMENT'].includes(String(order.status || '').toUpperCase())) {
            return replyV1(\`✅ Pembayaran order \${ref} sudah terdeteksi. QR tidak dikirim ulang. Status pembayaran: \${paymentStatus || order.paymentStatus}; proses order: \${order.status}.\`)
        }
        if (['CANCELED', 'CANCELLED', 'EXPIRED', 'FAILED', 'REFUNDED'].includes(paymentStatus) || (payment.expiredAt && Number(payment.expiredAt) <= Date.now())) {
            return replyV1(\`⚠️ Invoice \${payment.merchantRef} tidak lagi aman untuk dibayar. Status gateway: \${paymentStatus || 'EXPIRED'}. Tidak ada tagihan baru dibuat; cek \${prefix}orderstatus \${ref} atau hubungi owner.\`)
        }

        let image = null
        try { image = await storeService.qrBuffer(order) } catch (error) { console.error('[STORE QR RESEND]', ref, error?.stack || error) }
        if (!image) console.error('[STORE QR RESEND EMPTY]', JSON.stringify({ orderRef: ref, paymentRef: order?.paymentRef || '', hasQrString: Boolean(order?.qrString), hasQrUrl: Boolean(order?.qrUrl), hasCheckoutUrl: Boolean(order?.checkoutUrl) }))
        const caption =
            \`╭─〔 🧾 TAMPILKAN ULANG QRIS STORE 〕\\n\` +
            \` Order   : *\${order.ref}*\\n\` +
            \` Produk  : *\${order.productName}*\\n\` +
            \` Total   : *Rp\${storeService.formatMoney(order.price)}*\\n\` +
            \` Status  : *\${paymentStatus || order.paymentStatus || 'UNPAID'}*\\n\` +
            \`╰────────────────\\n\\n\` +
            \`\${image ? 'Scan QRIS ini untuk membayar order yang sama.' : \`⚠️ Gambar QRIS masih tidak tersedia. \${payment.checkoutUrl ? \`Buka link invoice: \${payment.checkoutUrl}\` : 'Hubungi owner untuk pemeriksaan; jangan membayar QR lain.'}\`}\\n\` +
            \`Tidak ada tagihan baru dibuat. Cek status: \${prefix}orderstatus \${ref}.\` +
            (payment.checkoutUrl ? \`\\n🔗 Invoice: \${payment.checkoutUrl}\` : '')
        return sendStoreOrderInteractive(order, image, caption)
    } catch (error) {
        return replyV1(\`❌ QR order belum dapat ditampilkan ulang: \${error?.message || error}\\n\\nStatus order tidak diubah oleh perintah ini. Jangan membuat order duplikat; coba \${prefix}orderstatus \${ref} atau hubungi owner.\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:orderqris",
  commands: ["orderqris"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
