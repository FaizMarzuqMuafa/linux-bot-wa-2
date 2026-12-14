import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "jasherbuy":
{
    const requestedPlan = String(args[0] || 'premium').toLowerCase()
    const map = { premium: 'jasherpremium', owner: 'jasherowner', ceo: 'jasherceo' }
    const key = map[requestedPlan] || (storeService.getProduct(args[0])?.type === 'jasher' ? String(args[0]).toLowerCase() : '')
    if (!key) return replyV1(\`Gunakan: *\${prefix}jasherbuy premium|owner|ceo*\`)
    const plan = key.replace(/^jasher/, '')
    const ceoCandidates = Array.isArray(global.ceoJids)
        ? global.ceoJids.map(jid => String(jid || '').includes('@') ? String(jid) : \`\${String(jid || '').replace(/\\D/g, '')}@s.whatsapp.net\`).filter(Boolean)
        : []
    const isCeo = isCreator || ceoCandidates.some(jid => normalizeOwnerJid(jid) === normalizeOwnerJid(m.sender))
    if (plan === 'premium' && !isPremium && !isCreator) return replyV1('❌ Paket Jasher Premium hanya dapat dibeli oleh user premium.')
    if (plan === 'owner' && !isCreator) return replyV1(mess.owner)
    if (plan === 'ceo' && !isCeo) return replyV1('❌ Paket CEO hxeryuu-ai untuk CEO/owner.')
    try {
        const created = await storeService.createOrder({ jid: m.sender, productKey: key, pushname })
        let image = null
        try { image = await storeService.qrBuffer(created.order) } catch (e) { console.error('[JASHER QR]', e?.message || e) }
        const caption =
            \`╭─〔 💸 JASHER CHECKOUT 〕\\n\` +
            \` 🧾 Order : *\${created.order.ref}*\\n\` +
            \` 📦 Paket : *\${created.order.productName}*\\n\` +
            \` 💰 Total : *Rp\${storeService.formatMoney(created.order.price)}*\\n\` +
            \` ⏳ Status: *MENUNGGU PEMBAYARAN*\\n\` +
            \`╰────────────────\\n\\n\` +
            \`\${image ? 'Scan QRIS. Setelah PAID, bot akan meminta materi share.' : \`⚠️ QRIS belum berhasil ditampilkan sebagai gambar. \${created.order.checkoutUrl ? \`Buka link invoice: \${created.order.checkoutUrl}\` : 'Jangan membayar melalui QR lain; hubungi owner untuk memeriksa data invoice.'}\`}\\n\` +
            \`Cek status: \${prefix}orderstatus \${created.order.ref}\\n\` +
            \`Jika QR tidak muncul: \${prefix}orderqr \${created.order.ref}\\n\` +
            \`Batalkan order: \${prefix}ordercancel \${created.order.ref}\` +
            (created.order.checkoutUrl ? \`\\n🔗 Invoice: \${created.order.checkoutUrl}\` : '')
        return sendStoreOrderInteractive(created.order, image, caption)
    } catch (e) {
        return replyV1(\`❌ Gagal membuat order Jasher: \${e?.message || e}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:jasherbuy",
  commands: ["jasherbuy"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
