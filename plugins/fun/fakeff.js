import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "fakeff":
{
    const input = String(text || '').trim()
    if (!input.includes('|')) return replyV1(\`🎮 *FREE FIRE LOBBY MOCKUP*\\n\\nContoh: \${prefix}fakeff 1|Xnalz\\nContoh random: \${prefix}fakeff random|Xnalz\\nTemplate tersedia: 1–22 atau random.\`)
    const divider = input.indexOf('|')
    const template = input.slice(0, divider).trim()
    const playerName = input.slice(divider + 1).trim()
    if (!playerName) return replyV1(\`Nama pemain belum diisi. Contoh: \${prefix}fakeff 1|Xnalz\`)
    try {
        await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => {})
        const result = await xeryuuV18Features.createFakeFF(template, playerName)
        await conn.sendMessage(m.chat, {
            image: result.buffer,
            caption: \`🎮 *FREE FIRE LOBBY — MOCKUP*\\n👤 Nama: \${result.name.toUpperCase()}\\n🖼️ Template: \${result.template}\\n\\n_Label SIMULASI/FAN-MADE ditambahkan pada gambar._\`
        }, { quoted: m })
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {})
    } catch (error) {
        console.error('[FAKEFF ERROR]', error?.stack || error)
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {})
        return replyV1(\`❌ FakeFF gagal: \${error?.message || error}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:fakeff",
  commands: ["fakeff"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
