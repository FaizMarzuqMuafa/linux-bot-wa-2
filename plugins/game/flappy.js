import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "flappy":
{
    try { await sendRichHtmlGame(conn, m.chat, 'flappy') }
    catch (error) { console.error('[RICHHTML flappy]', error?.stack || error); await replyV1(\`❌ Gagal membuka Flappy Bird: \${error?.message || error}\`) }
    break
}
}`;

export default createLegacyCommandPlugin({
  name: "command:flappy",
  commands: ["flappy"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
