import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "space":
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
  name: "command:space",
  commands: ["space"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
