import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "cppayout":
{
    if (m.isGroup) return replyV1('🔒 Kelola convert pulsa hanya melalui chat pribadi bot.')
    const session = convertPulsaSessionForCurrentUser()
    if (!session || session.step !== 'payout') return replyV1(\`Sesi pilihan pencairan tidak ditemukan. Mulai ulang dengan \${prefix}convertpulsa.\`)
    const index = Number(args[0])
    const methods = safeConvertPayoutMethods(session.payoutMethods)
    if (!Number.isSafeInteger(index) || index < 0 || index >= methods.length) return replyV1('❌ Pilihan e-wallet tidak valid. Buka ulang pilihan metode pencairan.')
    const method = methods[index]
    saveConvertPulsaSession({ step: 'payout_number', payoutMethod: String(method.value), payoutMethodLabel: String(method.label || method.value), payoutOptionIndex: index })
    return sendConvertPulsaWaQuickReplyMenu({
        text: \`╭─═⪩ 💳 DATA PENERIMA ⪨═─╮\\n\` +
            \`│ Metode: \${method.label || method.value}\\n\` +
            \`│ Pulsa: Rp\${convertPulsaService.formatMoney(session.amount)}\\n\` +
            \`│ Estimasi: \${session.estimatedAmount == null ? 'Belum tersedia' : \`Rp\${convertPulsaService.formatMoney(session.estimatedAmount)}\`}\\n\` +
            \`\\n\\nMasukkan nomor rekening/nomor e-wallet tujuan. Pastikan nomor benar karena kesalahan nomor tujuan bisa menyebabkan dana salah kirim.\`,
        footer: 'Xeryuu-MD × Sendrich • Data Penerima',
        buttons: [{ title: '❌ Batalkan draft', id: \`\${prefix}cpcancel\` }],
        fallbackText: \`Masukkan nomor tujuan dalam angka saja. Batalkan draft dengan \${prefix}cpcancel.\`
    })
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:cppayout",
  commands: ["cppayout"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
