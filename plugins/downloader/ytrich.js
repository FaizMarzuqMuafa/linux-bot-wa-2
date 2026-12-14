import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "ytrich":
{
    if (!text) return replyV1(\`Contoh: \${prefix}ytrich lofi chill\`)
    try {
        await conn.sendMessage(m.chat, { react: { text: '🔎', key: m.key } }).catch(() => {})

        try {
            await sendRichYoutube(conn, m.chat, { query: text })
            await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {})
            return
        } catch (richError) {
            console.error('[YTRICH RICH PLAYER]', richError?.stack || richError)

            const results = await searchYouTube(text, 6)
            if (!results.length) throw new Error('Video YouTube tidak ditemukan')
            let out = \`▶️ YTRICH FALLBACK\\n 🔎 Query: *\${text}*\\n Rich Player gagal dikirim: \${richError?.message || richError}\\n\\n\\n\`
            results.forEach((item, i) => {
                out += \`HASIL \${i + 1}\\n\`
                out += \` 🎵 *\${item.title}*\\n 👤 \${item.channel}\\n 🔗 \${item.url}\\n ⏱️ \${item.duration || '-'}\\n\`
                out += \`\\n\\n\`
            })
            await conn.sendMessage(m.chat, { text: out.trim() }, { quoted: m })
        }

        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {})
    } catch (error) {
        console.error('[RICH YOUTUBE]', error?.stack || error)
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {})
        return replyV1(\`❌ YTRICH gagal: \${error?.message || error}\`)
    }
}
break
break
}`;

export default createLegacyCommandPlugin({
  name: "command:ytrich",
  commands: ["ytrich"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
