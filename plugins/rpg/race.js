import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "race":
{
    try { await sendRichHtmlGame(conn, m.chat, 'racing') }
    catch (error) { console.error('[RICHHTML racing]', error?.stack || error); await replyV1(\`❌ Gagal membuka Xeryuu Racing: \${error?.message || error}\`) }
    break
}
}`;

export default createLegacyCommandPlugin({
  name: "command:race",
  commands: ["race"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
