import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "tetromino":
{
    try { await sendRichHtmlGame(conn, m.chat, 'tetromino') }
    catch (error) { console.error('[RICHHTML tetromino]', error?.stack || error); await replyV1(\`❌ Gagal membuka Tetromino/Tetris: \${error?.message || error}\`) }
    break
}
}`;

export default createLegacyCommandPlugin({
  name: "command:tetromino",
  commands: ["tetromino"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
