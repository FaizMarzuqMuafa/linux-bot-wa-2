import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "spacegame":
{
    try {
        await sendRichHtmlGame(conn, m.chat, 'space-shooter')
    } catch (error) {
        console.error('[RICHHTML space-shooter]', error?.stack || error)
        await replyV1(\`❌ Gagal membuka Space Shooter: \${error?.message || error}\`)
    }
    break
}
}`;

export default createLegacyCommandPlugin({
  name: "command:spacegame",
  commands: ["spacegame"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
