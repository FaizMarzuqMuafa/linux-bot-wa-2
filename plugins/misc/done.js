import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "done":
{
    if (!isOwner) return replyV1(mess.owner)
    if (!args[0]) return replyV1(\`Contoh panel: \${prefix}done ORDXXXX | URL | USERNAME | PASSWORD\\nContoh sewa: \${prefix}done ORDXXXX\`)
    try {
        const order = storeService.getOrder(args[0])
        if (!order) return replyV1('❌ Order tidak ditemukan.')
        if (order.productType === 'rental') {
            const rental = await storeService.activateRental(order.ref)
            return replyV1(\`✅ Sewa *\${rental.id}* aktif sampai *\${new Date(rental.expiresAt).toLocaleString('id-ID')}*.\`)
        }
        const parts = q.split('|').map(v => v.trim())
        const ref = parts.shift()
        const done = await storeService.finishPanel(ref, { url: parts[0], username: parts[1], password: parts.slice(2).join(' | ') })
        return replyV1(\`✅ Order *\${done.ref}* selesai dan data panel sudah dikirim.\`)
    } catch (e) {
        return replyV1(\`❌ \${e?.message || e}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:done",
  commands: ["done"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
