import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "tourl":
{
    const mediaMessage = qmsg || m.quoted
    const mediaMime = String((mediaMessage?.msg || mediaMessage)?.mimetype || mime || '').split(';')[0].trim().toLowerCase()
    if (!mediaMessage || !mediaMime || mediaMime === 'application/octet-stream') {
        return replyV1(\`Kirim atau reply gambar, video, audio, atau dokumen dengan caption \${prefix}tourl.\`)
    }
    let temporaryMedia = null
    let tourlStage = 'download'
    try {
        temporaryMedia = await conn.downloadAndSaveMediaMessage(mediaMessage)
        const mediaBuffer = fs.readFileSync(temporaryMedia)
        if (!mediaBuffer.length) throw tourlService.tourlError('empty')
        if (mediaBuffer.length > tourlService.MAX_UPLOAD_BYTES) throw tourlService.tourlError('too-large')
        tourlStage = 'upload'
        const extension = tourlService.getExtension(mediaMime)
        // Catbox saja (alur Mornye), tanpa fallback.
        const upload = await tourlService.uploadCatboxFirst(mediaBuffer, {
            filename: \`xeryuu-\${Date.now()}.\${extension}\`,
            mimeType: mediaMime
        })
        const resultText = [
            '✅ *TOURL BERHASIL*',
            '',
            \`📦 Media: \${upload.filename}\`,
            \`📏 Ukuran: \${(upload.bytes / 1024 / 1024).toFixed(2)} MB\`,
            '',
            \`• \${upload.provider}: \${upload.url}\`
        ].join('\\n')
        await conn.sendMessage(m.chat, { text: resultText }, { quoted: m })
    } catch (error) {
        console.error('[TOURL]', error?.stack || error)
        await replyV1(tourlService.tourlFailureText(error, tourlStage))
    } finally {
        if (temporaryMedia) {
            try { if (fs.existsSync(temporaryMedia)) fs.unlinkSync(temporaryMedia) }
            catch (cleanupError) { console.warn('[TOURL CLEANUP]', cleanupError?.message || cleanupError) }
        }
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:tourl",
  commands: ["tourl"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
