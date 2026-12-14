import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "bratvideo":
{
                const bratVideoText = String(text || m.quoted?.text || m.quoted?.body || '').trim()
                if (!bratVideoText) return replyV1(\`Contoh: \${prefix + command} halo dunia\`)
                try {
                    const stickerBuffer = await bratService.createBratVideoSticker(bratVideoText)
                    await conn.sendMessage(m.chat, { sticker: stickerBuffer }, { quoted: m })
                } catch (error) {
                    console.error('[BRAT VIDEO]', error?.stack || error)
                    await replyV1(\`❌ Gagal membuat stiker brat bergerak.\\n\${String(error?.message || error).slice(0, 220)}\`)
                }
            }
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:bratvideo",
  commands: ["bratvideo"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
