import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "richneonabyss":
{
    try {
        await sendRichHtmlGame(conn, m.chat, 'neon-abyss')
    } catch (error) {
        console.error('[RICHHTML neon-abyss]', error?.stack || error)
        await replyV1(\`❌ Gagal membuka Neon Abyss: \${error?.message || error}\`)
    }
    break
}
}`;

export default createLegacyCommandPlugin({
  name: "command:richneonabyss",
  commands: ["richneonabyss"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
