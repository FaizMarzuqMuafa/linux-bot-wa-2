import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "animebrat":
{
    if (!text?.trim()) return replyV1(\`Contoh: \${prefix}animebrat halo dunia\`)
    try {
        const buffer = await bratService.createAnimeBratImage(text.trim())
        await conn.sendAsSticker(m.chat, buffer, m, { packname: global.packname, author: global.author })
    } catch (error) {
        console.error('[ANIME BRAT]', error?.stack || error)
        return replyV1(\`❌ Gagal membuat Anime BRAT. \${String(error?.message || error).slice(0, 180)}\`)
    }
    return
}
break
}`;

export default withAIImageSupport(createLegacyCommandPlugin({
  name: "command:animebrat",
  commands: ["animebrat"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
}));
