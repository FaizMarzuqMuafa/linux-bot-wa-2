import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "depositqris":
{
    const ref = String(args[0] || '').trim().toUpperCase()
    if (!ref) return replyV1(\`Contoh: \${prefix}depositqr DEPXXXX\\nPerintah ini menampilkan ulang invoice yang sama; tidak membuat tagihan baru.\`)
    try {
        const before = depositService.get(ref)
        if (!before) return replyV1('❌ Invoice deposit tidak ditemukan.')
        if (before.jid !== m.sender && !isOwner) return replyV1('❌ Invoice ini bukan milik akun kamu.')
        if (String(before.kind || 'DEPOSIT').toUpperCase() !== 'DEPOSIT') return replyV1(\`❌ Referensi ini bukan deposit saldo. Untuk Store gunakan \${prefix}orderqr <ref-order>.\`)

        await sendPaymentProgressNotice(\`⏳ Memeriksa invoice deposit \${ref} sebelum menampilkan ulang QRIS...\`)
        const tx = await depositService.check(ref)
        const status = String(tx.status || '').toUpperCase()
        if (['PAID', 'SUCCESS', 'SETTLED'].includes(status) || tx.credited) {
            return replyV1(\`✅ Invoice \${tx.merchantRef} sudah dibayar/terkredit. QR tidak dikirim ulang agar tidak terjadi pembayaran ganda. Saldo deposit: Rp\${depositService.formatMoney(tx.balanceAfter ?? 0)}.\`)
        }
        if (['CANCELED', 'CANCELLED', 'EXPIRED', 'FAILED', 'REFUNDED'].includes(status) || (tx.expiredAt && Number(tx.expiredAt) <= Date.now())) {
            return replyV1(\`⚠️ Invoice \${tx.merchantRef} tidak lagi aman untuk dibayar. Status gateway: \${status || 'EXPIRED'}. Tidak ada invoice baru dibuat; cek status atau buat deposit baru setelah transaksi lama dipastikan selesai.\`)
        }

        let image = null
        try { image = await depositService.qrBuffer(tx) } catch (error) { console.error('[DEPOSIT QR RESEND]', ref, error?.stack || error) }
        if (!image) console.error('[DEPOSIT QR RESEND EMPTY]', JSON.stringify({ ref, hasQrString: Boolean(tx?.qrString), hasQrImage: Boolean(tx?.qrImage), hasCheckoutUrl: Boolean(tx?.checkoutUrl) }))
        const caption =
            \`╭─〔 💳 TAMPILKAN ULANG DEPOSIT 〕\\n\` +
            \` Invoice : *\${tx.merchantRef}*\\n\` +
            \` Nominal : *Rp\${depositService.formatMoney(tx.amount)}*\\n\` +
            \` Status  : *\${tx.status}*\\n\` +
            \`╰────────────────\\n\\n\` +
            \`\${image ? 'Scan QRIS ini untuk membayar invoice yang sama.' : \`⚠️ Gambar QRIS masih tidak tersedia. \${tx.checkoutUrl ? \`Buka link invoice: \${tx.checkoutUrl}\` : 'Hubungi owner untuk pemeriksaan; jangan membayar QR lain.'}\`}\\n\` +
            \`Tidak ada tagihan baru dibuat. Cek status: \${prefix}depositstatus \${ref}.\` +
            (tx.checkoutUrl ? \`\\n🔗 Invoice: \${tx.checkoutUrl}\` : '')
        return sendDepositInteractive(tx, image, caption)
    } catch (error) {
        return replyV1(\`❌ QR deposit belum dapat ditampilkan ulang: \${error?.message || error}\\n\\nStatus invoice tidak diubah oleh perintah ini. Jangan membuat pembayaran duplikat; coba cek \${prefix}depositstatus \${ref} atau hubungi owner.\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:depositqris",
  commands: ["depositqris"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
