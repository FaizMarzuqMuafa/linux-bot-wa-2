import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "snake":
{
    try { await sendRichHtmlGame(conn, m.chat, 'snake') }
    catch (error) { console.error('[RICHHTML snake]', error?.stack || error); await replyV1(\`❌ Gagal membuka Snake Neon Ultra: \${error?.message || error}\`) }
    break
}
}`;

export default createLegacyCommandPlugin({
  name: "command:snake",
  commands: ["snake"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
