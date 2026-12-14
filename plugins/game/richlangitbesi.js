import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "richlangitbesi":
{
    try {
        await sendRichHtmlGame(conn, m.chat, 'langit-besi')
    } catch (error) {
        console.error('[RICHHTML langit-besi]', error?.stack || error)
        await replyV1(\`❌ Gagal membuka Langit Besi 1944: \${error?.message || error}\`)
    }
    break
}
}`;

export default createLegacyCommandPlugin({
  name: "command:richlangitbesi",
  commands: ["richlangitbesi"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
