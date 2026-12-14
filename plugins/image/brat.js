import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "brat":
{
    const bratText = String(text || '').trim()
    if (!bratText) return replyV1(\`Contoh: \${prefix + command} Halo dunia\`)
    try {
        let imageBuffer
        if (typeof bratService.createXeryuuStyleBrat === 'function') {
            imageBuffer = await bratService.createXeryuuStyleBrat(bratText)
        } else if (typeof bratService.createLocalClassicBratImage === 'function') {
            console.warn('[BRAT] createXeryuuStyleBrat tidak tersedia; memakai renderer lokal.')
            imageBuffer = await bratService.createLocalClassicBratImage(bratText)
        } else if (typeof bratService.createBratImage === 'function') {
            console.warn('[BRAT] Renderer Xeryuu/lokal tidak tersedia; memakai createBratImage.')
            imageBuffer = await bratService.createBratImage(bratText, { backgroundColor: '#a8ff9e', fontColor: '#111111' })
        } else {
            throw new Error('Modul library/brat.js tidak memiliki renderer BRAT yang kompatibel. Salin library/brat.js dari ZIP revisi lalu restart bot.')
        }
        // Stiker WhatsApp berukuran 512×512, jadi upscale HD 4x/2x hanya memperlambat (puluhan detik) tanpa menambah mutu.
        const stickerBuffer = imageBuffer
        await conn.sendAsSticker(m.chat, stickerBuffer, m, {
            packname: global.packname,
            author: global.author
        })
    } catch (error) {
        console.error('[BRAT XERYUU STYLE ERROR]', error?.stack || error)
        await replyV1(\`❌ Gagal membuat stiker BRAT.\\n\${String(error?.message || error).slice(0, 220)}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:brat",
  commands: ["brat"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
