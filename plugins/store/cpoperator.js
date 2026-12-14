import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "cpoperator":
{
    if (m.isGroup) return replyV1('🔒 Kelola convert pulsa hanya melalui chat pribadi bot.')
    const session = convertPulsaSessionForCurrentUser()
    if (!session || !Array.isArray(session.operators)) return replyV1(\`Sesi menu tidak ditemukan. Mulai ulang dengan \${prefix}convertpulsa.\`)
    const index = Number(args[0])
    if (!Number.isSafeInteger(index) || index < 0 || index >= session.operators.length) return replyV1(\`Pilihan operator tidak valid. Buka ulang \${prefix}convertpulsa.\`)
    const operator = session.operators[index]
    if (!operator || !operator.available) return replyV1('❌ Operator sedang offline atau maintenance menurut API PesanJasa. Pilih operator yang tersedia.')
    saveConvertPulsaSession({ step: 'amount', operatorId: String(operator.id), operatorName: operator.name, minAmount: operator.minAmount, maxAmount: operator.maxAmount, selectedOperatorAt: Date.now() })
    const suggestions = [30000, 50000, 100000, 200000, 500000]
        .filter(amount => (operator.minAmount == null || amount >= operator.minAmount) && (operator.maxAmount == null || amount <= operator.maxAmount))
        .slice(0, 4)
    const buttons = suggestions.map(amount => ({ title: \`Rp\${convertPulsaService.formatMoney(amount)}\`, id: \`\${prefix}cpamount \${amount}\` }))
    buttons.push({ title: '❌ Batalkan draft', id: \`\${prefix}cpcancel\` })
    return sendConvertPulsaWaQuickReplyMenu({
        text: \`╭─═⪩ 💱 NOMINAL PULSA ⪨═─╮\\n\` +
            \`│ Operator: \${operator.name}\\n\` +
            \`│ Kurs: \${convertRateLabel(operator)}\\n\` +
            \`│ Minimum: \${operator.minAmount ? \`Rp\${convertPulsaService.formatMoney(operator.minAmount)}\` : 'sesuai provider'}\\n\` +
            \`│ Maksimum: \${operator.maxAmount ? \`Rp\${convertPulsaService.formatMoney(operator.maxAmount)}\` : 'sesuai provider'}\\n\` +
            \`\\n\\nPilih nominal dengan tombol atau ketik nominal pulsa (angka saja). Bot akan menghitung estimasi langsung dari API PesanJasa sebelum membuat pesanan.\`,
        footer: 'Xeryuu-MD × Sendrich • Nominal',
        buttons,
        fallbackText: \`Masukkan nominal pulsa. Minimal \${operator.minAmount ? \`Rp\${convertPulsaService.formatMoney(operator.minAmount)}\` : 'sesuai batas PesanJasa'}. Contoh: \${prefix}cpamount 50000. Batalkan draft: \${prefix}cpcancel.\`
    })
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:cpoperator",
  commands: ["cpoperator"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
