import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "videonote":
{
    const q = m.quoted ? m.quoted : m
    const mimeType = (q.msg || q).mimetype || q.mediaType || ''
    if (!/^video(?:\\/|$)/i.test(mimeType)) {
        return replyV1(\`📹 Reply video dengan *\${prefix + command}*\\n\\nMaksimal durasi 60 detik.\`)
    }
    const duration = Number((q.msg || q).seconds || q.message?.videoMessage?.seconds || 0)
    if (duration > 60) {
        return replyV1(\`❌ Video terlalu panjang (\${duration} detik).\\nMaksimal 60 detik untuk PTV/PhotoLive.\`)
    }
    try {
        await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } })
        const media = typeof q.download === 'function' ? await q.download() : await conn.downloadMediaMessage(q)
        if (!media || !media.length) throw new Error('Media video kosong atau gagal diunduh.')
        await conn.sendMessage(m.chat, { video: media, ptv: true }, { quoted: m })
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })
    } catch (error) {
        console.error('[PHOTOLIVE/PTV]', error?.stack || error)
        await replyV1(\`❌ Gagal mengubah video menjadi PhotoLive/PTV.\\nDetail: \${error?.message || error}\`)
    }
    break
}
}`;

export default createLegacyCommandPlugin({
  name: "command:videonote",
  commands: ["videonote"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
