import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "fakedana":
{
    const nominal = String(text || '').trim()
    if (!nominal) return replyV1(\`💳 *DANA MOCKUP / SIMULASI*\\n\\nContoh: \${prefix}fakedana 150000\\n\\nHasil diberi watermark SIMULASI dan bukan bukti transfer/pembayaran.\`)
    try {
        await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => {})
        const result = await xeryuuV18Features.createFakeDana(nominal)
        await conn.sendMessage(m.chat, {
            image: result.buffer,
            caption: \`💳 *DANA MOCKUP — SIMULASI*\\nNominal contoh: Rp \${result.amount}\\n\\n⚠️ Ini hanya desain contoh, bukan transaksi, bukti transfer, atau konfirmasi pembayaran.\`
        }, { quoted: m })
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {})
    } catch (error) {
        console.error('[FAKEDANA ERROR]', error?.stack || error)
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {})
        return replyV1(\`❌ Mockup DANA gagal dibuat: \${error?.message || error}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:fakedana",
  commands: ["fakedana"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
