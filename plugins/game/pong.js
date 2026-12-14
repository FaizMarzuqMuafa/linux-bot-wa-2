import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "pong":
{
    try { await sendRichHtmlGame(conn, m.chat, 'pong') }
    catch (error) { console.error('[RICHHTML pong]', error?.stack || error); await replyV1(\`❌ Gagal membuka Xeryuu Pong: \${error?.message || error}\`) }
    break
}
}`;

export default createLegacyCommandPlugin({
  name: "command:pong",
  commands: ["pong"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
