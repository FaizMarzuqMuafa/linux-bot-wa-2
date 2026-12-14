import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "topupprices":
{
    const game = String(args[0] || '').toLowerCase()
    if (!game) {
        return sendWaListMenu({
            text: \`💰 DAFTAR HARGA TOP UP\\n\\nPilih game untuk membuka katalog nominal dan harga.\\n\\nHarga mengikuti daftar provider terbaru yang berhasil diambil bot.\`,
            title: 'Pilih game',
            artworkKey: 'topup',
            footer: 'Xeryuu Store • Daftar Harga',
            sections: [{ title: 'Pilih kategori', rows: [
                { title: '💎 Free Fire', description: 'Diamond dan membership', id: \`\${prefix}cekharga ff\` },
                { title: '⚔️ Mobile Legends', description: 'Diamond Mobile Legends', id: \`\${prefix}cekharga ml\` },
                { title: '🎮 Roblox', description: 'Robux dan produk terkait', id: \`\${prefix}cekharga roblox\` },
                { title: '🏬 Menu Store', description: 'Kembali ke semua layanan', id: \`\${prefix}store\` }
            ] }],
            fallbackText: \`Pilih game: \${prefix}cekharga ff, \${prefix}cekharga ml, atau \${prefix}cekharga roblox.\`
        })
    }
    if (!['ff', 'ml', 'roblox'].includes(game)) return replyV1('Game yang tersedia: ff, ml, roblox')
    try {
        const list = await topupService.prices(game)
        if (!list.length) return replyV1(\`❌ Produk \${game.toUpperCase()} belum tersedia dari provider.\`)

        const pageSize = 7
        const totalPages = Math.max(1, Math.ceil(list.length / pageSize))
        const page = Math.max(1, Math.min(totalPages, Math.floor(Number(args[1]) || 1)))
        const products = list.slice((page - 1) * pageSize, page * pageSize)
        const rows = products.map(product => ({
            title: \`\${game === 'ff' ? '💎' : game === 'ml' ? '⚔️' : '🎮'} \${product.name}\`.slice(0, 24),
            description: \`Rp\${topupService.formatMoney(product.sellingPrice)} • pilih untuk order\`,
            id: \`\${prefix}topupbuy \${game} \${product.code}\`
        }))
        if (page > 1) rows.push({
            title: '⬅️ Halaman sebelumnya',
            description: \`Kembali ke halaman \${page - 1}\`,
            id: \`\${prefix}topupprices \${game} \${page - 1}\`
        })
        if (page < totalPages) rows.push({
            title: '➡️ Halaman berikutnya',
            description: \`Lihat halaman \${page + 1} dari \${totalPages}\`,
            id: \`\${prefix}topupprices \${game} \${page + 1}\`
        })
        rows.push({ title: '🎮 Pilih game lain', description: 'Kembali ke menu top up', id: \`\${prefix}topup\` })

        const fallbackLines = products.map(product =>
            \`• \${product.name} — Rp\${topupService.formatMoney(product.sellingPrice)}\\n  \${prefix}topupbuy \${game} \${product.code} \${game === 'ml' ? 'ID SERVER' : 'ID/USERNAME'}\`
        ).join('\\n')
        const menuText =
            \`🎮 \${game.toUpperCase()} • TOP UP\\n\\n\` +
            \`📦 Produk tersedia: \${list.length}\\n\` +
            \`📄 Halaman \${page}/\${totalPages}\\n\\n\` +
            \`Pilih nominal, lalu ikuti format ID tujuan yang diberikan bot.\\n\` +
            \`💳 Pembelian langsung memotong saldo bot. Saldo kurang? Ketuk Deposit saat membeli.\`

        return sendWaListMenu({
            text: menuText,
            title: \`Nominal \${game.toUpperCase()}\`,
            artworkKey: 'topup',
            footer: 'Xeryuu Store • Top Up',
            sections: [{ title: 'Nominal tersedia', rows }],
            fallbackText: \`\${menuText}\\n\\n\${fallbackLines}\`
        })
    } catch (e) {
        return replyV1(\`❌ Gagal mengambil harga: \${e?.message || e}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:topupprices",
  commands: ["topupprices"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
