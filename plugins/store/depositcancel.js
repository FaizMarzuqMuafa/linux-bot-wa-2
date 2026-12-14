import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "depositcancel":
{
    const ref = String(args[0] || '').trim()
    if (!ref) return replyV1(\`Contoh: \${prefix}depositcancel DEPXXXX\`)
    try {
        const txBefore = depositService.get(ref)
        if (!txBefore) return replyV1('❌ Invoice pembayaran tidak ditemukan.')
        if (txBefore.jid !== m.sender && !isOwner) return replyV1('❌ Invoice ini bukan milik kamu.')
        if (String(txBefore.kind || 'DEPOSIT').toUpperCase() !== 'DEPOSIT') {
            return replyV1('❌ Perintah ini hxeryuu-ai untuk invoice deposit saldo. Untuk order Store/Jadibot/Sewa Bot, gunakan status order agar alur stok dan pembayaran tetap sinkron.')
        }

        const tx = await depositService.cancel(ref, m.sender)
        const cleanup = await deleteStoredQrMessages(tx, ref)
        return replyV1(
            \`╭─〔 ❌ TRANSAKSI DIBATALKAN 〕\\n\` +
            \` 🧾 Invoice : *\${tx.merchantRef}*\\n\` +
            \` 💰 Nominal : *Rp\${depositService.formatMoney(tx.amount)}*\\n\` +
            \` 📌 Status  : *CANCELED*\\n\` +
            \`╰────────────────\\n\\n\` +
            \`\${cleanup.failed ? '⚠️ Penghapusan QRIS tidak dapat dikonfirmasi sepenuhnya. Jangan gunakan QR lama; hubungi owner jika pesan masih terlihat.' : \`✅ Pesan QRIS/control berhasil dihapus (\${cleanup.deleted} pesan).\`}
Pembatalan ini bersifat lokal. Jika QR lama sempat disimpan dan tetap dibayar, sistem akan mengamankan nominal terkonfirmasi ke Saldo Biasa agar dana tidak hilang.\`
        )
    } catch (e) {
        return replyV1(\`❌ Gagal membatalkan transaksi: \${e?.message || e}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:depositcancel",
  commands: ["depositcancel"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
