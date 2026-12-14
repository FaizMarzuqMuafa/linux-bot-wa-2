import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "orderstatus":
{
    if (!args[0]) return replyV1(\`Contoh: \${prefix}orderstatus ORDXXXX\`)
    try {
        let order = storeService.getOrder(args[0])
        if (!order) return replyV1('❌ Order tidak ditemukan.')
        if (order.jid !== m.sender && !isOwner) return replyV1('❌ Order ini bukan milik akun kamu.')
        if (order.paymentRef) {
            await depositService.check(order.paymentRef)
            order = storeService.getOrder(args[0]) || order
        }
        return replyV1(
            \`╭─〔 📦 STATUS ORDER 〕\\n\` +
            \` Ref      : *\${order.ref}*\\n\` +
            \` Produk   : *\${order.productName}*\\n\` +
            \` Harga    : *Rp\${storeService.formatMoney(order.price)}*\\n\` +
            \` Bayar    : *\${order.paymentStatus}*\\n\` +
            \` Proses   : *\${order.status}*\\n\` +
            \`╰────────────────\`
        )
    } catch (e) {
        return replyV1(\`❌ \${e?.message || e}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:orderstatus",
  commands: ["orderstatus"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
