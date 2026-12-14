import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "belijadibot":
{
    let key = String(args[0] || '').trim()
    if (command === 'orderpanel' && !key) return sendStoreProductSelectionMenu('panel', 1)
    if (['sewa', 'sewabot', 'belisewa', 'ordersewa'].includes(command) && !key) return sendStoreProductSelectionMenu('rental', 1)
    if (['jadibot', 'belijadibot'].includes(command) && !key) return sendStoreProductSelectionMenu('jadibot', 1)
    if (!key) return sendStoreProductSelectionMenu('all', 1)
    const product = storeService.getProduct(key)
    if (!product) return replyV1(\`❌ Produk *\${key}* tidak ditemukan. Gunakan \${prefix}listproduk.\`)
    if (typeof depositService.ready === 'function' && !depositService.ready()) {
        return replyV1('❌ Gateway QRIS Store belum dikonfigurasi. Isi salah satu: ShopeePay (SHOPEEPAY_CLIENT_ID, SHOPEEPAY_CLIENT_SECRET, SHOPEEPAY_MERCHANT_EXT_ID, SHOPEEPAY_STORE_EXT_ID / field shopeePay*) atau KaseraPay (KASERAPAY_API_KEY / field kaseraPayApiKey) di environment atau settings.js lokal, lalu restart bot. Order belum dibuat.')
    }
    await sendPaymentProgressNotice(\`⏳ Menyiapkan invoice QRIS untuk \${product.name}. Tunggu sebentar dan jangan checkout ulang sebelum hasilnya muncul.\`)
    try {
        const created = await storeService.createOrder({ jid: m.sender, productKey: key, pushname })
        let image = null
        try { image = await storeService.qrBuffer(created.order) } catch (e) { console.error('[STORE QR BUFFER]', e?.stack || e) }
        if (!image) console.error('[STORE QR BUFFER EMPTY]', JSON.stringify({ orderRef: created?.order?.ref || '', paymentRef: created?.order?.paymentRef || '', hasQrString: Boolean(created?.payment?.qrString), hasQrImage: Boolean(created?.payment?.qrImage), hasCheckoutUrl: Boolean(created?.payment?.checkoutUrl), provider: created?.payment?.provider || '' }))
        const caption =
            \`╭━━━〔 🧾 ORDER STORE 〕━━━╮\\n\` +
            \`🆔 Referensi : \${created.order.ref}\\n\` +
            \`📦 Produk    : \${created.order.productName}\\n\` +
            \`💰 Total     : Rp\${storeService.formatMoney(created.order.price)}\\n\` +
            \`📌 Status    : \${String(created.order.paymentStatus || created.payment.status || 'UNPAID').toUpperCase()}\\n\` +
            \`╰━━━━━━━━━━━━━━━━━━━━╯\\n\\n\` +
            \`\${image ? '1. Scan QRIS di atas menggunakan aplikasi pembayaran.' : \`⚠️ QRIS belum berhasil ditampilkan sebagai gambar. \${created.order.checkoutUrl ? \`Buka link invoice: \${created.order.checkoutUrl}\` : 'Jangan membayar lewat QR lain; hubungi owner untuk memeriksa data invoice.'}\`}\\n\` +
            \`2. Tunggu pembayaran terverifikasi oleh sistem.\\n\` +
            \`3. Cek perkembangan melalui \${prefix}orderstatus \${created.order.ref}.\\n\` +
            \`4. Jika QR tidak muncul, tampilkan ulang invoice yang sama: \${prefix}orderqr \${created.order.ref}.\\n\` +
            \`5. Jika batal sebelum membayar: \${prefix}ordercancel \${created.order.ref}.\` +
            (created.order.checkoutUrl ? \`\\n\\n🔗 Invoice: \${created.order.checkoutUrl}\` : '')
        return sendStoreOrderInteractive(created.order, image, caption)
    } catch (e) {
        return replyV1(\`❌ Gagal membuat order: \${e?.message || e}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:belijadibot",
  commands: ["belijadibot"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
