import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "richplane":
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
  name: "command:richplane",
  commands: ["richplane"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
