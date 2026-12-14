import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "jasherkirim":
{
    if (!args[0] || !args.slice(1).length) return replyV1(\`Contoh: \${prefix}jasherkirim ORDXXXX | https://wa.me/... | pesan share\`)
    const raw = text
    const parts = raw.split('|').map(v => v.trim())
    const ref = String(parts.shift() || '').toUpperCase()
    const target = parts.shift() || ''
    const message = parts.join(' | ').trim()
    const order = storeService.getOrder(ref)
    if (!order || order.productType !== 'jasher') return replyV1('❌ Order Jasher tidak ditemukan.')
    if (order.jid !== m.sender && !isCreator) return replyV1('❌ Order ini bukan milik kamu.')
    if (!['WAITING_CONTENT', 'WAITING_PROCESS', 'PROCESSING'].includes(String(order.status))) return replyV1(\`❌ Order belum siap menerima materi. Status: *\${order.status}*\`)
    if (!target || !message) return replyV1(\`Format: \${prefix}jasherkirim \${ref} | target/link | pesan\`)
    const updated = storeService.updateOrder(ref, {
        status: 'WAITING_PROCESS',
        jasher: { ...(order.jasher || {}), target, message, submittedAt: Date.now() }
    })
    try {
        await conn.sendMessage(m.chat, { text: \`✅ Materi Jasher *\${ref}* sudah diterima. Owner akan memprosesnya.\` }, { quoted: m })
        if (isCreator) return
        const ownerJid = String(owner || '').includes('@') ? String(owner) : \`\${String(owner || '').replace(/\\D/g, '')}@s.whatsapp.net\`
        await conn.sendMessage(ownerJid, { text: \`📣 *JASHER MATERI BARU*\\n\\n🧾 \${updated.ref}\\n👤 @\${m.sender.split('@')[0]}\\n🎯 \${target}\\n💬 \${message}\`, mentions: [m.sender] }).catch(() => {})
    } catch {}
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:jasherkirim",
  commands: ["jasherkirim"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
