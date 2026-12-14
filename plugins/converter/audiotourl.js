import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "audiotourl":
{
    const q = m.quoted ? m.quoted : m
    const mimetype = String((q.msg || q).mimetype || q.mediaType || '').split(';')[0].trim().toLowerCase()

    if (!/audio|ogg|mp3|m4a|opus/.test(mimetype)) {
        return replyV1(\`❌ Kirim atau reply audio/voice note untuk diubah jadi URL dengan *\${prefix + command}*\`)
    }

    let tourlStage = 'download'
    try {
        await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => {})
        const media = typeof q.download === 'function' ? await q.download() : null
        if (!Buffer.isBuffer(media) || !media.length) throw tourlService.tourlError('empty')
        if (media.length > tourlService.MAX_UPLOAD_BYTES) throw tourlService.tourlError('too-large')
        tourlStage = 'upload'
        // Catbox saja (alur Mornye), tanpa fallback.
        const upload = await tourlService.uploadCatboxFirst(media, {
            filename: \`xeryuu-\${Date.now()}.\${tourlService.getExtension(mimetype)}\`,
            mimeType: mimetype
        })
        const fileSizeInMB = media.length / (1024 * 1024)
        const fileSize = fileSizeInMB >= 1 ? \`\${fileSizeInMB.toFixed(2)} MB\` : \`\${(media.length / 1024).toFixed(2)} KB\`
        await conn.sendMessage(m.chat, { text: \`✅ URL berhasil dibuat: \${upload.url}\\n*Ukuran:* \${fileSize}\` }, { quoted: m })
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {})
    } catch (error) {
        console.error('[AUDIOTOURL]', error?.stack || error)
        await replyV1(tourlService.tourlFailureText(error, tourlStage))
    }
}
;
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:audiotourl",
  commands: ["audiotourl"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
