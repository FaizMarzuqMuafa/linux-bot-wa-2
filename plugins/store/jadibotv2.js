import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

// Khusus owner: menjalankan alur Jadibot yang sama persis dengan pembelian biasa, tetapi tanpa QRIS
// dan tanpa memotong stok, supaya owner bisa mengetes apakah pairing + session jadibot berfungsi.
export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "jadibotv2":
{
    if (!isCreator) return replyV1(mess.owner)
    if (m.isGroup) return replyV1('🔐 Gunakan perintah ini lewat chat pribadi bot agar kode pairing tidak terlihat anggota grup.')

    let phone = ''
    let productKey = ''
    let days
    for (const token of args.map(item => String(item || '').trim()).filter(Boolean)) {
        if (/^\\+?\\d{8,15}$/.test(token)) phone = token.replace(/\\D/g, '')
        else if (storeService.getProduct(token)?.type === 'jadibot') productKey = storeService.getProduct(token).key
        else if (/^\\d{1,3}d?$/i.test(token)) days = Number(token.replace(/\\D/g, ''))
        else {
            return replyV1(
                \`🧪 *JADIBOT V2 (TES OWNER)*\\n\\n\` +
                \`Format:\\n\` +
                \`• \${prefix}jadibotv2 → buat order tes, lalu kirim nomor di chat berikutnya\\n\` +
                \`• \${prefix}jadibotv2 628123456789 → langsung pairing ke nomor itu\\n\` +
                \`• Tambahan opsional: kunci produk jadibot (mis. jadibot30d) dan masa aktif dalam hari (mis. 1)\\n\\n\` +
                \`Contoh: \${prefix}jadibotv2 628123456789 jadibot 1\`
            )
        }
    }

    let created
    try {
        created = await storeService.createOwnerTestOrder({ jid: m.sender, productKey, pushname, durationDays: days })
    } catch (e) {
        return replyV1(\`❌ Gagal membuat order tes: \${e?.message || e}\`)
    }
    const { order, product } = created

    if (!phone) {
        return replyV1(
            \`> 🧪 *JADIBOT V2 (TES OWNER)*\\n> \\n\` +
            \`> 🧾 Order: *\${order.ref}*\\n\` +
            \`> 📦 Paket: *\${product.name}* · \${order.durationDays} hari\\n\` +
            \`> 💰 Pembayaran: dilewati (khusus owner, stok tidak berkurang)\\n> \\n\` +
            \`> 📱 Kirim *nomor WhatsApp* yang ingin dipairing.\\n\` +
            \`> Contoh: *628123456789*\\n> \\n\` +
            \`> Setelah nomor diterima, alurnya sama persis dengan Jadibot biasa: session dibuat dan kode pairing dikirim.\`
        )
    }

    await replyV1(\`⏳ Menjalankan alur Jadibot untuk *\${phone}* (order tes \${order.ref}, \${order.durationDays} hari). Kode pairing dikirim sebentar lagi.\`)
    try {
        const handled = await storeService.handleCustomerInput(m.sender, phone)
        if (!handled) return replyV1(\`❌ Order tes tidak ditemukan atau sudah selesai. Kirim ulang \${prefix}jadibotv2.\`)
    } catch (e) {
        return replyV1(\`❌ Alur Jadibot gagal: \${e?.message || e}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:jadibotv2",
  commands: ["jadibotv2"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
