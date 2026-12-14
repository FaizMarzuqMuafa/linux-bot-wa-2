import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "cprefresh":
{
    if (m.isGroup) return replyV1('🔒 Cek convert pulsa hanya melalui chat pribadi bot.')
    const ref = String(args[0] || '').trim().toUpperCase()
    if (!ref) return replyV1(\`Contoh: \${prefix}cpstatus CPX...\`)
    let transaction = convertPulsaService.findOrder(ref)
    if (!transaction || transaction.channel !== 'whatsapp' || transaction.userId !== m.sender) return replyV1('❌ Referensi tidak ditemukan atau bukan milik akun kamu.')
    try {
        if (transaction.providerTrxId && !['SUCCESS', 'FAILED', 'EXPIRED', 'CREATE_FAILED', 'REVIEW_REQUIRED'].includes(String(transaction.status || '').toUpperCase())) {
            transaction = await convertPulsaService.refresh(ref, { channel: 'whatsapp', userId: m.sender })
        }
        return sendConvertPulsaTransaction(transaction)
    } catch (error) {
        console.error('[CONVERT PULSA STATUS]', error?.stack || error)
        return sendConvertPulsaWaQuickReplyMenu({
            text: \`\${formatConvertPulsaTransaction(transaction)}\\n\\n⚠️ Status terbaru belum bisa diambil dari PesanJasa: \${error?.message || error}. Status tersimpan tidak diubah; coba lagi nanti.\`,
            footer: 'Xeryuu-MD × Sendrich • Status',
            buttons: [{ title: '🔄 Coba cek lagi', id: \`\${prefix}cpstatus \${ref}\` }],
            fallbackText: \`Status provider belum dapat diambil. Coba \${prefix}cpstatus \${ref} lagi nanti. Jangan mengirim pulsa ulang.\`
        })
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:cprefresh",
  commands: ["cprefresh"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
