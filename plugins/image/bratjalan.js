import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "bratjalan":
{
    const scrollingText = String(text || '').trim()
    if (!scrollingText) return replyV1(\`Contoh: \${prefix + command} Halo dunia\`)
    try {
        const stickerBuffer = await bratService.createScrollingBratSticker(scrollingText)
        await conn.sendAsSticker(m.chat, stickerBuffer, m, {
            packname: global.packname,
            author: global.author
        })
    } catch (error) {
        console.error('[BRAT SCROLL]', error?.stack || error)
        await replyV1(\`❌ Gagal membuat BRAT berjalan.\\n\${String(error?.message || error).slice(0, 220)}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:bratjalan",
  commands: ["bratjalan"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
