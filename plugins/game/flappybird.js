import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "flappybird":
{
    try { await sendRichHtmlGame(conn, m.chat, 'flappy') }
    catch (error) { console.error('[RICHHTML flappy]', error?.stack || error); await replyV1(\`❌ Gagal membuka Flappy Bird: \${error?.message || error}\`) }
    break
}
}`;

export default createLegacyCommandPlugin({
  name: "command:flappybird",
  commands: ["flappybird"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
