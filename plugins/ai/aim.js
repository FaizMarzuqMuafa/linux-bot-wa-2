import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "aim":
{
    try { await sendRichHtmlGame(conn, m.chat, 'aim-shooter') }
    catch (error) { console.error('[RICHHTML aim-shooter]', error?.stack || error); await replyV1(\`❌ Gagal membuka Aim Shooter: \${error?.message || error}\`) }
    break
}
}`;

export default withAIImageSupport(createLegacyCommandPlugin({
  name: "command:aim",
  commands: ["aim"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
}));
