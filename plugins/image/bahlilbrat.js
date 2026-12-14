import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "bahlilbrat":
{
    if (!text?.trim()) return replyV1(\`Contoh: \${prefix + command} Halo dunia\`)
    const variant = command === 'bratbahlil' ? 'bahlil' : 'handwritten'
    try {
        const buffer = await bratService.createTemplateBrat(text.trim(), variant)
        await conn.sendAsSticker(m.chat, buffer, m, { packname: global.packname, author: global.author })
    } catch (error) {
        console.error(\`[BRAT \${variant.toUpperCase()}]\`, error?.stack || error)
        await replyV1(\`❌ Gagal membuat stiker brat template.\\n\${String(error?.message || error).slice(0, 220)}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:bahlilbrat",
  commands: ["bahlilbrat"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
