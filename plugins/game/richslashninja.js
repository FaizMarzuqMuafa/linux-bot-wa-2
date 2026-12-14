import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "richslashninja":
{
    try {
        await sendRichHtmlGame(conn, m.chat, 'slash-ninja')
    } catch (error) {
        console.error('[RICHHTML slash-ninja]', error?.stack || error)
        await replyV1(\`❌ Gagal membuka Neon Slash: \${error?.message || error}\`)
    }
    break
}
}`;

export default createLegacyCommandPlugin({
  name: "command:richslashninja",
  commands: ["richslashninja"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
