import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "purchaseqrisstatus":
{
    const ref = String(args[0] || '').trim()
    if (!ref) return replyV1(\`Contoh: \${prefix}purchaseqrisstatus INVOICE\`)
    try {
        const before = depositService.get(ref)
        if (!before || String(before.kind || '').toUpperCase() === 'DEPOSIT') return replyV1('❌ Invoice pembelian tidak ditemukan.')
        if (before.jid !== m.sender && !isOwner) return replyV1('❌ Invoice ini bukan milik akun kamu.')
        const tx = await depositService.check(ref)
        return replyV1(\`╭─〔 📲 STATUS QRIS PEMBELIAN 〕\\n Invoice : \${tx.merchantRef}\\n Produk  : \${tx.items?.[0]?.name || '-'}\\n Nominal : Rp\${depositService.formatMoney(tx.totalPay || tx.amount)}\\n Status  : \${tx.status}\\n Fulfill : \${tx.handlerProcessedAt ? 'SELESAI' : tx.fulfillmentPaused ? 'BUTUH PEMERIKSAAN OWNER' : 'DIPROSES OTOMATIS'}\\n╰────────────────\\n\\nPembayaran ini adalah invoice pembelian langsung, bukan deposit saldo bot.\`)
    } catch (error) { return replyV1(\`❌ Gagal cek invoice: \${error?.message || error}\`) }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:purchaseqrisstatus",
  commands: ["purchaseqrisstatus"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
