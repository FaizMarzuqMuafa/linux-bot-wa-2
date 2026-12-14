import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "mbim":
{
    try {
        await sendRichHtmlGame(conn, m.chat, 'mbim')
    } catch (error) {
        console.error('[RICHHTML mbim]', error?.stack || error)
        await replyV1(\`❌ Gagal membuka Highway Rush: \${error?.message || error}\`)
    }
    break
}
}`;

export default createLegacyCommandPlugin({
  name: "command:mbim",
  commands: ["mbim"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
