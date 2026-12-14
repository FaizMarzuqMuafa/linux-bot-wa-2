import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';
import nokosWa from '../../library/nokosWa.js';
globalThis.__xeryuuNokosWa = nokosWa;

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "topupbuy":
{
    const game = String(args[0] || '').toLowerCase()
    const code = String(args[1] || '').trim()
    const customerNo = String(args[2] || '').trim()
    const zone = String(args[3] || '').trim()

    if (!['ff', 'ml', 'roblox'].includes(game)) return replyV1(\`Format: \${prefix}topupbuy <ff|ml|roblox> <kode_produk> <ID/username> [server]\`)
    if (!code) return replyV1(\`Pilih produk dahulu melalui \${prefix}cekharga \${game}.\`)
    if (game === 'ml' && (!customerNo || !zone)) {
        return replyV1(\`✅ Produk Mobile Legends dipilih.\\n\\nFormat order:\\n\${prefix}topupbuy ml \${code} <ID> <SERVER>\\n\\nContoh: \${prefix}topupbuy ml \${code} 12345678 1234\`)
    }
    if (!customerNo) {
        const targetLabel = game === 'roblox' ? 'username Roblox' : 'ID game'
        return replyV1(\`✅ Produk \${code} dipilih.\\n\\nLanjutkan dengan format:\\n\${prefix}topupbuy \${game} \${code} <\${targetLabel}>\`)
    }
    if (!topupService.ready()) return replyV1('❌ API VIPayment belum dikonfigurasi. Periksa kredensial di settings.js.')

    try {
        const products = await topupService.prices(game)
        const product = products.find(item => String(item.code).toLowerCase() === code.toLowerCase())
        if (!product) return replyV1(\`❌ Kode produk \${code} tidak ditemukan pada katalog \${game.toUpperCase()}. Buka ulang \${prefix}cekharga \${game}.\`)
        const sellingPrice = Math.floor(Number(product.sellingPrice || 0))
        if (!Number.isSafeInteger(sellingPrice) || sellingPrice <= 0 || !product.code) {
            return replyV1('❌ Harga atau kode produk tidak valid. Pesanan tidak dibuat.')
        }
        const nameNums = String(product.name || '').match(/\\d+(?:[.,]\\d+)?/g) || []
        const serviceNominal = nameNums[0] ? nameNums[0].replace(',', '.') : String(product.name || code)
        const intent = purchasePayment.createIntent({
            type: 'TOPUP',
            jid: m.sender,
            source: 'whatsapp',
            pushname,
            amount: sellingPrice,
            label: \`\${game.toUpperCase()} • \${product.name} • \${customerNo}\${zone ? \` (\${zone})\` : ''}\`,
            details: {
                game,
                customerNo,
                zone,
                nominal: serviceNominal,
                serviceCode: String(product.code),
                productName: String(product.name)
            }
        })
        return await globalThis.__xeryuuNokosWa.buyNow({ conn, m, prefix, replyV1, sendWaListMenu, isCreator, pushname, mess, notifyOwner: notifyWaPurchaseOwner }, intent)
    } catch (error) {
        return replyV1(\`❌ Gagal menyiapkan top up: \${error?.message || error}\\nPesanan provider belum dibuat.\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:topupbuy",
  commands: ["topupbuy"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
