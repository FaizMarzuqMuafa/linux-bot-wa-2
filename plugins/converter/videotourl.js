import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "videotourl":
{
    if (!m.quoted) return replyV1("❌ Reply video nya bang")
    const mimetype = String((m.quoted.msg || m.quoted).mimetype || '').split(';')[0].trim().toLowerCase()
    if (!/video/.test(mimetype)) return replyV1("❌ Harus video (mp4)")

    let temporaryMedia = null
    let tourlStage = 'download'
    try {
        await replyV1("⏳ Uploading video...")
        temporaryMedia = await conn.downloadAndSaveMediaMessage(m.quoted)
        const mediaBuffer = fs.readFileSync(temporaryMedia)
        if (!mediaBuffer.length) throw tourlService.tourlError('empty')
        if (mediaBuffer.length > tourlService.MAX_UPLOAD_BYTES) throw tourlService.tourlError('too-large')
        tourlStage = 'upload'
        // Catbox saja (alur Mornye), tanpa fallback.
        const upload = await tourlService.uploadCatboxFirst(mediaBuffer, {
            filename: \`xeryuu-\${Date.now()}.\${tourlService.getExtension(mimetype)}\`,
            mimeType: mimetype
        })
        await replyV1(\`✅ *Upload Berhasil!*\\n\\n🔗 \${upload.url}\`)
    } catch (error) {
        console.error('[VIDEOTOURL]', error?.stack || error)
        await replyV1(tourlService.tourlFailureText(error, tourlStage))
    } finally {
        if (temporaryMedia) {
            try { if (fs.existsSync(temporaryMedia)) fs.unlinkSync(temporaryMedia) }
            catch (cleanupError) { console.warn('[VIDEOTOURL CLEANUP]', cleanupError?.message || cleanupError) }
        }
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:videotourl",
  commands: ["videotourl"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
