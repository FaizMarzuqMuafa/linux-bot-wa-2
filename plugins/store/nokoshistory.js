import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "nokoshistory":
{
    const list = nokosService.listOrders(m.sender, 10)
    if (!list.length) return sendWaListMenu({
        text: \`📱 RIWAYAT NOKOS\\n\\nBelum ada order NOKOS yang tercatat pada akun ini.\`,
        title: 'Riwayat NOKOS',
        artworkKey: 'nokos',
        sections: [{ title: 'Menu', rows: [
            { title: '🔎 Cari nomor', description: 'Lihat layanan dan stok', id: \`\${prefix}nokos\` },
            { title: '🏬 Kembali ke Store', description: 'Layanan digital lainnya', id: \`\${prefix}store\` }
        ] }]
    })

    const pageSize = 7
    const totalPages = Math.max(1, Math.ceil(list.length / pageSize))
    const page = Math.max(1, Math.min(totalPages, Math.floor(Number(args[0]) || 1)))
    const current = list.slice((page - 1) * pageSize, page * pageSize)
    const rows = current.map(order => ({
        title: \`📱 \${order.ref} • \${order.serviceName || order.service}\`.slice(0, 24),
        description: \`\${String(order.status || 'unknown').toUpperCase()} • Rp\${nokosService.money(order.sellingPrice)}\`,
        id: \`\${prefix}nokosstatus \${order.ref}\`
    }))
    if (page > 1) rows.push({ title: '⬅️ Halaman sebelumnya', description: \`Kembali ke halaman \${page - 1}\`, id: \`\${prefix}nokoslist \${page - 1}\` })
    if (page < totalPages) rows.push({ title: '➡️ Halaman berikutnya', description: \`Lihat halaman \${page + 1}\`, id: \`\${prefix}nokoslist \${page + 1}\` })
    rows.push({ title: '📱 Menu NOKOS', description: 'Kembali ke layanan NOKOS', id: \`\${prefix}nokos\` })

    const body =
        \`📱 RIWAYAT NOKOS\\n\\n\` +
        \`📦 Total order terakhir: \${list.length}\\n\` +
        \`📄 Halaman: \${page}/\${totalPages}\\n\\n\` +
        \`Pilih transaksi untuk melihat status dan OTP terbaru.\`
    const fallback = current.map(order => \`• \${order.ref} — \${order.serviceName || order.service} — \${String(order.status).toUpperCase()}\\n  \${prefix}nokosstatus \${order.ref}\`).join('\\n')
    return sendWaListMenu({
        text: body,
        title: 'Pilih transaksi',
        artworkKey: 'nokos',
        footer: 'Xeryuu Store • Riwayat NOKOS',
        sections: [{ title: 'Transaksi terbaru', rows }],
        fallbackText: \`\${body}\\n\\n\${fallback}\`
    })
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:nokoshistory",
  commands: ["nokoshistory"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
