import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "cpwayat":
{
    if (m.isGroup) return replyV1('🔒 Riwayat convert pulsa hanya dapat dibuka melalui chat pribadi bot.')
    const transactions = convertPulsaService.listByUser('whatsapp', m.sender, 8)
    if (!transactions.length) return sendConvertPulsaWaQuickReplyMenu({
        text: '📚 BELUM ADA RIWAYAT CONVERT PULSA\\n\\nMulai dari menu convert pulsa untuk melihat kurs dan membuat draft transaksi.',
        footer: 'Xeryuu-MD × Sendrich • Riwayat',
        buttons: [{ title: '💱 Mulai Convert', id: \`\${prefix}convertpulsa\` }]
    })
    const buttons = transactions.slice(0, 8).map(tx => ({ title: \`\${tx.ref} • \${String(tx.status).slice(0, 12)}\`.slice(0, 25), id: \`\${prefix}cpstatus \${tx.ref}\` }))
    return sendConvertPulsaWaQuickReplyMenu({
        text: \`📚 RIWAYAT CONVERT PULSA\\n\\n\${transactions.map((tx, index) => \`\${index + 1}. \${tx.ref}\\n   \${tx.operatorName || '-'} • Rp\${convertPulsaService.formatMoney(tx.amount)}\\n   Status: \${convertPulsaStatusLabel(tx.status)}\`).join('\\n\\n')}\\n\\nPilih transaksi untuk mengambil status terbaru.\`,
        footer: 'Xeryuu-MD × Sendrich • Riwayat',
        buttons
    })
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:cpwayat",
  commands: ["cpwayat"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
