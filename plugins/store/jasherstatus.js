import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "jasherstatus":
{
    const ref = String(args[0] || '').toUpperCase()
    if (!ref) return replyV1(\`Contoh: \${prefix}jasherstatus ORDXXXX\`)
    const order = storeService.getOrder(ref)
    if (!order || order.productType !== 'jasher') return replyV1('❌ Order Jasher tidak ditemukan.')
    if (order.jid !== m.sender && !isCreator) return replyV1(mess.owner)
    return replyV1(
        \`╭─〔 📣 STATUS JASHER 〕\\n\` +
        \` 🧾 Order  : *\${order.ref}*\\n\` +
        \` 📦 Paket  : *\${order.productName}*\\n\` +
        \` 💰 Harga  : *Rp\${storeService.formatMoney(order.price)}*\\n\` +
        \` 💳 Bayar  : *\${order.paymentStatus}*\\n\` +
        \` 📌 Proses : *\${order.status}*\\n\` +
        \` 🎯 Target : *\${order.jasher?.target || '-'}*\\n\` +
        \`╰────────────────\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:jasherstatus",
  commands: ["jasherstatus"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
