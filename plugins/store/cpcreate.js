import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "cpcreate":
{
    if (m.isGroup) return replyV1('🔒 Buat transaksi convert pulsa hanya melalui chat pribadi bot.')
    const session = convertPulsaSessionForCurrentUser()
    if (!session || session.step !== 'confirm') return replyV1('❌ Tidak ada konfirmasi transaksi yang aktif. Mulai ulang dari menu convert pulsa.')
    try {
        const transaction = await convertPulsaService.createOrder({ channel: 'whatsapp', userId: m.sender, pushname })
        return sendConvertPulsaTransaction(transaction)
    } catch (error) {
        console.error('[CONVERT PULSA CREATE]', error?.stack || error)
        const transaction = error?.localRef ? convertPulsaService.findOrder(error.localRef) : null
        if (transaction) return sendConvertPulsaTransaction(transaction)
        if (error?.code === 'ESTIMATE_CHANGED') {
            const latest = convertPulsaSessionForCurrentUser()
            if (latest?.step === 'confirm') {
                return sendConvertPulsaWaQuickReplyMenu({
                    text: \`⚠️ KURS BERUBAH — PERIKSA ULANG\\n\\n\` +
                        \`Operator: \${latest.operatorName}\\n\` +
                        \`Pulsa: Rp\${convertPulsaService.formatMoney(latest.amount)}\\n\` +
                        \`Estimasi terbaru: Rp\${convertPulsaService.formatMoney(latest.estimatedAmount)}\\n\` +
                        \`Metode: \${latest.payoutMethodLabel || latest.payoutMethod}\\n\` +
                        \`Nomor tujuan: \${latest.payoutAccountNumber}\\n\` +
                        \`Nama penerima: \${latest.payoutAccountName}\\n\` +
                        \`Nomor pengirim: \${latest.senderPhoneNumber}\\n\\n\` +
                        \`Belum ada order dibuat. Periksa estimasi terbaru ini; tekan Buat Pesanan lagi hanya jika kamu setuju.\`,
                    footer: 'Xeryuu-MD × Sendrich • Konfirmasi Ulang',
                    buttons: [
                        { title: '✅ Setuju & Buat', id: \`\${prefix}cpcreate\` },
                        { title: '❌ Batalkan Draft', id: \`\${prefix}cpcancel\` }
                    ],
                    fallbackText: \`Kurs berubah. Tinjau estimasi baru, lalu ketik \${prefix}cpcreate untuk setuju atau \${prefix}cpcancel untuk batal.\`
                })
            }
        }
        return replyV1(\`❌ Pesanan convert pulsa belum dibuat: \${error?.message || error}\\nJangan mengirim pulsa apa pun sebelum bot memberikan nomor tujuan resmi dari PesanJasa.\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:cpcreate",
  commands: ["cpcreate"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
