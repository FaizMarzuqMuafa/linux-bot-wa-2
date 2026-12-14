import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "brickbreaker":
{
    try { await sendRichHtmlGame(conn, m.chat, 'brick-breaker') }
    catch (error) { console.error('[RICHHTML brick-breaker]', error?.stack || error); await replyV1(\`❌ Gagal membuka Brick Breaker: \${error?.message || error}\`) }
    break
}
}`;

export default createLegacyCommandPlugin({
  name: "command:brickbreaker",
  commands: ["brickbreaker"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
