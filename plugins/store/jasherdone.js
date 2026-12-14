import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "jasherdone":
{
    if (!isCreator) return replyV1(mess.owner)
    const ref = String(args[0] || '').toUpperCase()
    if (!ref) return replyV1(\`Contoh: \${prefix}jasherdone ORDXXXX\`)
    const order = storeService.getOrder(ref)
    if (!order || order.productType !== 'jasher') return replyV1('❌ Order Jasher tidak ditemukan.')
    const updated = storeService.updateOrder(ref, { status: 'DONE', fulfilledAt: Date.now(), jasher: { ...(order.jasher || {}), completedAt: Date.now() } })
    await conn.sendMessage(updated.jid, { text: \`✅ Order Jasher *\${ref}* selesai diproses.\` }).catch(() => {})
    return replyV1(\`✅ \${ref} selesai.\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:jasherdone",
  commands: ["jasherdone"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
