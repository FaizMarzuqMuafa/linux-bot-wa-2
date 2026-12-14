import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "depositstatus":
{
    if (!args[0]) return replyV1(\`Contoh: \${prefix}depositstatus DEPXXXX\`)
    try {
        const before = depositService.get(args[0])
        if (!before) return replyV1('❌ Invoice deposit tidak ditemukan.')
        if (before.jid !== m.sender && !isOwner) return replyV1('❌ Invoice ini bukan milik akun kamu.')
        if (String(before.kind || 'DEPOSIT').toUpperCase() !== 'DEPOSIT') {
            return replyV1('❌ Referensi tersebut bukan invoice deposit saldo. Untuk Store/Jadibot/Sewa Bot gunakan .orderstatus <ref>; untuk invoice pembelian yang didukung gunakan .purchaseqrisstatus <ref>.')
        }
        await sendPaymentProgressNotice(\`⏳ Memeriksa status invoice deposit \${String(args[0]).toUpperCase()}...\`)
        const tx = await depositService.check(args[0])
        return replyV1(
            \`╭─〔 💳 STATUS DEPOSIT 〕\\n\` +
            \` Invoice : *\${tx.merchantRef}*\\n\` +
            \` Nominal : *Rp\${depositService.formatMoney(tx.amount)}*\\n\` +
            \` Status  : *\${tx.status}*\\n\` +
            \` Credited: *\${tx.credited ? 'YA' : 'BELUM'}*\\n\` +
            \`╰────────────────\`
        )
    } catch (e) {
        return replyV1(\`❌ \${e?.message || e}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:depositstatus",
  commands: ["depositstatus"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
