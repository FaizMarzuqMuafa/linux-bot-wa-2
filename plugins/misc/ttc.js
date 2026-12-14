import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "ttc":
{
    try {
        await sendRichHtmlGame(conn, m.chat, 'tictactoe')
    } catch (error) {
        console.error('[RICHHTML ttt]', error?.stack || error)
        await replyV1(\`❌ Gagal membuka Tic-Tac-Toe: \${error?.message || error}\`)
    }
    break
}
}`;

export default createLegacyCommandPlugin({
  name: "command:ttc",
  commands: ["ttc"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
