import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "tourl2rich":
{
    const q = m.quoted ? m.quoted : m
    const mediaMessage = q.msg || q
    const rawMime = String(mediaMessage.mimetype || q.mediaType || '').split(';')[0].trim().toLowerCase()
    const mimetype = rawMime === 'image/jpg' ? 'image/jpeg' : rawMime

    if (!mimetype.startsWith('image/')) {
        return replyV1(
            \`❌ TOURL2 saat ini menggunakan Pixhost, yang hanya menerima gambar.\\n\` +
            \`Format yang didukung: JPG/JPEG, PNG, GIF, WebP, dan AVIF (maksimal 10 MB).\\n\\n\` +
            \`Kirim atau reply sebuah gambar, lalu ketik *\${prefix + command}*.\`
        )
    }
    if (!tourlService.isPixhostImageType(mimetype)) {
        return replyV1('❌ Format gambar tidak didukung Pixhost. Gunakan JPG/JPEG, PNG, GIF, WebP, atau AVIF.')
    }

    try {
        await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => {})
        const media = typeof q.download === 'function' ? await q.download() : null
        if (!Buffer.isBuffer(media) || media.length === 0) {
            throw new Error('Gambar tidak berhasil didownload dari WhatsApp. Kirim ulang atau reply gambar langsung.')
        }

        const fileSizeInMB = media.length / (1024 * 1024)
        if (media.length > tourlService.PIXHOST_MAX_UPLOAD_BYTES) {
            throw new Error(\`Ukuran gambar \${fileSizeInMB.toFixed(2)} MB. Batas Pixhost adalah 10 MB per gambar.\`)
        }
        const fileSize = fileSizeInMB >= 1
            ? \`\${fileSizeInMB.toFixed(2)} MB\`
            : \`\${(media.length / 1024).toFixed(2)} KB\`
        const extension = tourlService.getExtension(mimetype)
        const filename = \`xeryuu-\${Date.now()}.\${extension}\`

        console.log('[TOURL2 PIXHOST] Upload dimulai:', { filename, mimetype, size: fileSize })
        const uploaded = await tourlService.uploadPixhostImage(media, filename, mimetype)
        console.log('[TOURL2 PIXHOST] Upload berhasil:', uploaded.pageUrl)

        await sendRichTourl(conn, m.chat, {
            url: uploaded.mediaUrl,
            openUrl: uploaded.pageUrl,
            mimetype,
            size: fileSize,
            filename,
            uploadHost: 'Pixhost'
        })
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {})
    } catch (e) {
        console.error('[TOURL2 PIXHOST ERROR]', e?.stack || e)
        await conn.sendMessage(m.chat, {
            text: \`❌ Gagal membuat Rich URL melalui Pixhost.\\n\\nDetail:\\n\${e?.message || e}\`
        }, { quoted: m }).catch(() => {})
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {})
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:tourl2rich",
  commands: ["tourl2rich"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
