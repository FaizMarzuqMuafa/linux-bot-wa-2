import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "storeorders":
{
    if (!isOwner) return replyV1(mess.owner)
    const list = storeService.listOrders(50)
    if (!list.length) return replyV1('📦 Belum ada order store yang tercatat.')

    const pageSize = 7
    const totalPages = Math.max(1, Math.ceil(list.length / pageSize))
    const page = Math.max(1, Math.min(totalPages, Math.floor(Number(args[0]) || 1)))
    const current = list.slice((page - 1) * pageSize, page * pageSize)
    const rows = current.map(order => ({
        title: \`🧾 \${order.ref} • \${order.productName}\`.slice(0, 24),
        description: \`Rp\${storeService.formatMoney(order.price)} • \${String(order.paymentStatus || 'UNPAID')} / \${String(order.status || 'PENDING')}\`.slice(0, 72),
        id: \`\${prefix}orderstatus \${order.ref}\`
    }))
    if (page > 1) rows.push({ title: '⬅️ Halaman sebelumnya', description: \`Kembali ke halaman \${page - 1}\`, id: \`\${prefix}storeorders \${page - 1}\` })
    if (page < totalPages) rows.push({ title: '➡️ Halaman berikutnya', description: \`Lihat halaman \${page + 1} dari \${totalPages}\`, id: \`\${prefix}storeorders \${page + 1}\` })
    rows.push({ title: '🏬 Menu Store', description: 'Kembali ke menu toko', id: \`\${prefix}store\` })

    const body =
        \`╭━━━〔 📦 MONITOR ORDER STORE 〕━━━╮\\n\` +
        \`🔢 Total order terakhir: \${list.length}\\n\` +
        \`📄 Halaman: \${page}/\${totalPages}\\n\\n\` +
        \`Pilih transaksi untuk melihat status pembayaran dan proses.\\n\` +
        \`╰━━━━━━━━━━━━━━━━━━━━╯\`
    const fallback = current.map(order =>
        \`• \${order.ref} — \${order.productName}\\n  Rp\${storeService.formatMoney(order.price)} | \${order.paymentStatus} | \${order.status}\\n  \${prefix}orderstatus \${order.ref}\`
    ).join('\\n')
    return sendWaListMenu({
        text: body,
        title: 'Pilih order',
        footer: 'Xeryuu Store • Owner dashboard',
        sections: [{ title: 'Order terbaru', rows }],
        fallbackText: \`\${body}\\n\\n\${fallback}\`
    })
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:storeorders",
  commands: ["storeorders"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
