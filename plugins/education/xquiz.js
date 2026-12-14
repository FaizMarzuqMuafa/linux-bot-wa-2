import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "xquiz":
{
    try { await sendRichHtmlGame(conn, m.chat, 'quiz-hard') }
    catch (error) { console.error('[RICHHTML quiz]', error?.stack || error); await replyV1(\`❌ Gagal membuka Xeryuu Quiz: \${error?.message || error}\`) }
    break
}
}`;

export default createLegacyCommandPlugin({
  name: "command:xquiz",
  commands: ["xquiz"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
