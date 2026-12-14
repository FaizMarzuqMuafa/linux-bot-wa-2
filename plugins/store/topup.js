import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';
import nokosWa from '../../library/nokosWa.js';
globalThis.__xeryuuNokosWa = nokosWa;

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "topup":
{
    let game = command
    let values = args.slice()
    if (command === 'topup') game = String(values.shift() || '').toLowerCase()
    if (!['ff', 'ml', 'roblox'].includes(game)) {
        const topupMenuText =
            \`🎮 TOP UP GAME\\n\\n\` +
            \`Pilih game untuk melihat nominal dan harga.\\n\\n\` +
            \`Format pembelian membutuhkan ID/username dan nominal:\\n\` +
            \`• \${prefix}ff <ID> <nominal>\\n\` +
            \`• \${prefix}ml <ID> <server> <nominal>\\n\` +
            \`• \${prefix}roblox <username> <nominal>\\n\\n\` +
            \`Pembelian langsung memotong saldo bot. Jika saldo kurang, kamu akan diberi tombol Deposit.\`
        return sendWaListMenu({
            text: \`🎮 XERYUU TOP UP\\n\\nPilih game untuk melihat nominal, harga terbaru, dan langkah order.\\n\\n💎 Free Fire\\n⚔️ Mobile Legends\\n🎮 Roblox\\n\\nHarga mengikuti daftar provider yang tersedia saat menu dibuka.\`,
            title: 'Pilih game',
            artworkKey: 'topup',
            footer: 'Xeryuu Store • Game Top Up',
            sections: [{
                title: 'Game tersedia',
                rows: [
                    { title: '💎 Free Fire', description: 'Lihat nominal dan harga FF', id: \`\${prefix}cekharga ff\` },
                    { title: '⚔️ Mobile Legends', description: 'Lihat diamond dan harga ML', id: \`\${prefix}cekharga ml\` },
                    { title: '🎮 Roblox', description: 'Lihat pilihan top up Roblox', id: \`\${prefix}cekharga roblox\` },
                    { title: '🏬 Kembali ke Store', description: 'Pilih layanan lainnya', id: \`\${prefix}store\` }
                ]
            }],
            fallbackText: \`\${topupMenuText}\\n\\nKetik \${prefix}cekharga ff|ml|roblox untuk melihat harga.\`
        })
    }
    let customerNo, zone = '', nominal
    if (game === 'ml') {
        if (values.length < 3) return replyV1(\`Contoh: \${prefix}ml 12345678 1234 86\`)
        customerNo = String(values[0]).trim(); zone = String(values[1]).trim(); nominal = values[2]
    } else {
        if (values.length < 2) return replyV1(\`Contoh: \${prefix}\${game} \${game === 'roblox' ? 'Username' : '123456789'} 70\`)
        customerNo = String(values[0]).trim(); nominal = values[1]
    }
    if (!topupService.ready()) return replyV1('❌ API VIPayment belum dikonfigurasi. Periksa kredensial VIPayment pada settings.js lalu restart bot.')
    if (!customerNo || (game === 'ml' && !zone)) return replyV1('❌ ID/zone tujuan tidak valid.')
    try {
        const products = await topupService.prices(game)
        const target = Number(String(nominal).replace(/[^0-9.]/g, ''))
        const product = products.find(p => {
            const nums = String(p.name || '').match(/\\d+(?:[.,]\\d+)?/g) || []
            return nums.some(n => Number(n.replace(',', '.')) === target)
        }) || products.find(p => String(p.name).toLowerCase().includes(String(nominal).toLowerCase()))
        if (!product) return replyV1(\`❌ Nominal *\${nominal}* tidak tersedia untuk \${game.toUpperCase()}. Gunakan \${prefix}cekharga \${game}.\`)
        const sellingPrice = Math.floor(Number(product.sellingPrice || 0))
        if (!Number.isSafeInteger(sellingPrice) || sellingPrice <= 0 || !product.code) return replyV1('❌ Harga atau kode produk VIPayment tidak valid. Pesanan tidak dibuat.')
        const nameNums = String(product.name || '').match(/\\d+(?:[.,]\\d+)?/g) || []
        const serviceNominal = nameNums[0] ? nameNums[0].replace(',', '.') : String(nominal)
        const intent = purchasePayment.createIntent({
            type: 'TOPUP', jid: m.sender, source: 'whatsapp', pushname, amount: sellingPrice,
            label: \`\${game.toUpperCase()} • \${product.name} • \${customerNo}\${zone ? \` (\${zone})\` : ''}\`,
            details: { game, customerNo, zone, nominal: serviceNominal, serviceCode: String(product.code), productName: String(product.name) }
        })
        return await globalThis.__xeryuuNokosWa.buyNow({ conn, m, prefix, replyV1, sendWaListMenu, isCreator, pushname, mess, notifyOwner: notifyWaPurchaseOwner }, intent)
    } catch (error) {
        return replyV1(\`❌ Gagal menyiapkan top up: \${error?.message || error}\\nPesanan provider belum dibuat.\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:topup",
  commands: ["topup"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
