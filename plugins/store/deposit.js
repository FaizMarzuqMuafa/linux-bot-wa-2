import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "deposit":
{
    const amount = args[0]
    if (!amount) {
        return replyV1(
            \`╭─〔 💳 DEPOSIT SALDO 〕
\` +
            \` 💰 Minimal : *Rp\${depositService.formatMoney(global.depositConfig?.minAmount || 1000)}*
\` +
            \` 💰 Maksimal: *Rp\${depositService.formatMoney(global.depositConfig?.maxAmount || 5000000)}*
\` +
            \`╰────────────────

\` +
            \`📝 *Cara deposit*
\` +
            \`1. \${prefix}deposit <nominal>
\` +
            \`2. Scan QRIS yang dikirim bot.
\` +
            \`3. Tunggu status PAID / cek \${prefix}depositstatus <ref>.

\` +
            \`Contoh: *\${prefix}deposit 25000*
\` +
            \`⚠️ Deposit menambah *saldo wallet*, bukan langsung membeli produk.\`
        )
    }
    if (typeof depositService.ready === 'function' && !depositService.ready()) {
        return replyV1('❌ Gateway QRIS belum dikonfigurasi. Isi salah satu: ShopeePay (SHOPEEPAY_CLIENT_ID, SHOPEEPAY_CLIENT_SECRET, SHOPEEPAY_MERCHANT_EXT_ID, SHOPEEPAY_STORE_EXT_ID / field shopeePay*) atau KaseraPay (KASERAPAY_API_KEY / field kaseraPayApiKey) di environment atau settings.js lokal, lalu restart bot. Tidak ada invoice baru dibuat.')
    }
    await sendPaymentProgressNotice('⏳ Menyiapkan invoice deposit QRIS. Tunggu sebentar dan jangan kirim perintah deposit yang sama berulang kali.')
    try {
        const tx = await depositService.create({
            jid: m.sender,
            amount,
            pushname
        })
        let image = null
        try { image = await depositService.qrBuffer(tx) } catch (e) { console.error('[QR DEPOSIT BUFFER]', e?.stack || e) }
        if (!image) console.error('[QR DEPOSIT BUFFER EMPTY]', JSON.stringify({ ref: tx?.merchantRef || '', hasQrString: Boolean(tx?.qrString), hasQrImage: Boolean(tx?.qrImage), hasCheckoutUrl: Boolean(tx?.checkoutUrl), provider: tx?.provider || '' }))

        const caption =
            \`╭─〔 💳 DEPOSIT SALDO 〕\\n\` +
            \` 🧾 Invoice: *\${tx.merchantRef}*\\n\` +
            \` 💰 Nominal: *Rp\${depositService.formatMoney(tx.amount)}*\\n\` +
            \` ⏳ Status: *\${tx.status}*\\n\` +
            \`╰────────────────\\n\\n\` +
            \`\${image ? 'Scan QRIS untuk membayar.' : \`⚠️ Gambar QRIS belum berhasil dirender. \${tx.checkoutUrl ? \`Buka link invoice: \${tx.checkoutUrl}\` : 'Jangan membayar melalui QR lain; hubungi owner untuk memeriksa data invoice.'}\`}\\n\` +
            \`Setelah membayar, gunakan *\${prefix}depositstatus \${tx.merchantRef}* jika notifikasi belum masuk.\\n\` +
            \`Jika QR tidak terlihat, tampilkan ulang invoice dengan *\${prefix}depositqr \${tx.merchantRef}*.\\n\\n\` +
            (tx.checkoutUrl ? \`🔗 Invoice: \${tx.checkoutUrl}\` : '')

        return sendDepositInteractive(tx, image, caption)
    } catch (e) {
        return replyV1(\`❌ Deposit gagal: \${e?.message || e}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:deposit",
  commands: ["deposit"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
