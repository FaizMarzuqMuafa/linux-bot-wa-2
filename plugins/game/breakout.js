import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "breakout":
{
    try { await sendRichHtmlGame(conn, m.chat, 'breakout') }
    catch (error) { console.error('[RICHHTML breakout]', error?.stack || error); await replyV1(\`❌ Gagal membuka Arrow Breakout: \${error?.message || error}\`) }
    break
}
}`;

export default createLegacyCommandPlugin({
  name: "command:breakout",
  commands: ["breakout"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
