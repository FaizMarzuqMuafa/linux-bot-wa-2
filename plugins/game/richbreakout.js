import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "richbreakout":
{
    try { await sendRichHtmlGame(conn, m.chat, 'breakout') }
    catch (error) { console.error('[RICHHTML breakout]', error?.stack || error); await replyV1(\`❌ Gagal membuka Arrow Breakout: \${error?.message || error}\`) }
    break
}
}`;

export default createLegacyCommandPlugin({
  name: "command:richbreakout",
  commands: ["richbreakout"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
