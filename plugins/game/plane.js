import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "plane":
{
    try {
        await sendRichHtmlGame(conn, m.chat, 'plane')
    } catch (error) {
        console.error('[RICHHTML plane]', error?.stack || error)
        await replyV1(\`❌ Gagal membuka Space Rush: \${error?.message || error}\`)
    }
    break
}
}`;

export default createLegacyCommandPlugin({
  name: "command:plane",
  commands: ["plane"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
