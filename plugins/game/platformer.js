import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "platformer":
{
    try { await sendRichHtmlGame(conn, m.chat, 'platformer') }
    catch (error) { console.error('[RICHHTML platformer]', error?.stack || error); await replyV1(\`❌ Gagal membuka Platformer: \${error?.message || error}\`) }
    break
}
}`;

export default createLegacyCommandPlugin({
  name: "command:platformer",
  commands: ["platformer"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
