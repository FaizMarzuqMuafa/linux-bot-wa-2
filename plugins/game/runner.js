import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "runner":
{
    try {
        await sendRichHtmlGame(conn, m.chat, 'dino')
    } catch (error) {
        console.error('[RICHHTML dino]', error?.stack || error)
        await replyV1(\`❌ Gagal membuka Dino Runner: \${error?.message || error}\`)
    }
    break
}
}`;

export default createLegacyCommandPlugin({
  name: "command:runner",
  commands: ["runner"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
