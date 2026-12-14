import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "shooter":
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
  name: "command:shooter",
  commands: ["shooter"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
