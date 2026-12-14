import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "topupstatus":
{
    if (!args[0]) return replyV1(\`Contoh: \${prefix}topupstatus TPXXXX\`)
    try {
        const old = topupService.getTransaction(args[0])
        if (!old) return replyV1('❌ Transaksi tidak ditemukan.')
        if (old.jid !== m.sender && !isOwner) return replyV1('❌ Transaksi ini bukan milik akun kamu.')
        const tx = await topupService.status(args[0])
        if (['gagal', 'error'].includes(String(tx.status).toLowerCase()) && tx.charged && !tx.refunded) {
            const refunded = await purchasePayment.refundFailedTopup(tx)
            if (refunded?.transaction) Object.assign(tx, refunded.transaction)
        }
        return replyV1(
            \`╭─〔 🎮 STATUS TOP UP 〕\\n\` +
            \` Ref     : *\${tx.ref}*\\n\` +
            \` Produk  : *\${tx.productName}*\\n\` +
            \` Status  : *\${tx.status}*\\n\` +
            \` Harga   : *Rp\${topupService.formatMoney(tx.sellingPrice)}*\\n\` +
            \` SN      : *\${tx.sn || '-'}*\\n\` +
            \` Refund  : *\${tx.refunded ? 'YA' : 'TIDAK'}*\\n\` +
            \`╰────────────────\\n\\n\${tx.message || ''}\`
        )
    } catch (e) {
        return replyV1(\`❌ \${e?.message || e}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:topupstatus",
  commands: ["topupstatus"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
