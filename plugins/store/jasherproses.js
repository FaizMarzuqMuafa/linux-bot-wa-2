import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "jasherproses":
{
    if (!isCreator) return replyV1(mess.owner)
    const ref = String(args[0] || '').toUpperCase()
    if (!ref) return replyV1(\`Contoh: \${prefix}jasherproses ORDXXXX\`)
    const order = storeService.getOrder(ref)
    if (!order || order.productType !== 'jasher') return replyV1('❌ Order Jasher tidak ditemukan.')
    const updated = storeService.updateOrder(ref, { status: 'PROCESSING', jasher: { ...(order.jasher || {}), processedAt: Date.now() } })
    await conn.sendMessage(updated.jid, { text: \`🚀 Order Jasher *\${ref}* sedang diproses owner.\` }).catch(() => {})
    return replyV1(\`✅ \${ref} ditandai *PROCESSING*.\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:jasherproses",
  commands: ["jasherproses"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
