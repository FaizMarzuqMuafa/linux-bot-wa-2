import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "fakestoryig":
{
    const q = m.quoted ? m.quoted : m
    const mime = String((q.msg || q).mimetype || '')
    if (!/^image\\//i.test(mime)) {
        return replyV1(\`✨ *FAKE STORY*\\n\\n1. Kirim atau reply foto.\\n2. Gunakan: \${prefix}fakestory username|caption\\n\\nContoh: reply gambar lalu kirim\\n\${prefix}fakestory yuusuke|hari yang indah\`)
    }
    const input = String(text || '').trim()
    const divider = input.indexOf('|')
    if (divider < 0) return replyV1(\`❌ Format harus username|caption.\\nContoh: \${prefix}fakestory yuusuke|hari yang indah\`)
    const username = input.slice(0, divider).trim().slice(0, 32) || 'Anonymous'
    const captionText = input.slice(divider + 1).trim().slice(0, 300) || '-'
    try {
        await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => {})
        const imageBuffer = await q.download()
        if (!Buffer.isBuffer(imageBuffer) || !imageBuffer.length) throw new Error('Gagal mengunduh foto. Coba kirim atau reply foto kembali.')
        const output = await xeryuuV18Features.createFakeStory(imageBuffer, username, captionText)
        await conn.sendMessage(m.chat, {
            image: output,
            caption: \`✅ *FakeStory berhasil dibuat (mockup)*\\n👤 Username: \${username}\\n📝 Caption: \${captionText}\\n\\n_Ini gambar simulasi, bukan unggahan Story asli._\`
        }, { quoted: m })
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {})
    } catch (error) {
        console.error('[FAKESTORY ERROR]', error?.stack || error)
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {})
        return replyV1(\`❌ FakeStory gagal: \${error?.message || error}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:fakestoryig",
  commands: ["fakestoryig"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
