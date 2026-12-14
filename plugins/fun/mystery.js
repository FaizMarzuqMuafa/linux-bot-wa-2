import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "mystery":
{
    try {
        await sendRichHtmlGame(conn, m.chat, 'murder-mystery')
    } catch (error) {
        console.error('[RICHHTML murder-mystery]', error?.stack || error)
        await replyV1(\`❌ Gagal membuka Murder Mystery: \${error?.message || error}\`)
    }
    break
}
}`;

export default createLegacyCommandPlugin({
  name: "command:mystery",
  commands: ["mystery"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
