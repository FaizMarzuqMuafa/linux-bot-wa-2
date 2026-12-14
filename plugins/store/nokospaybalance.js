import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';
import nokosWa from '../../library/nokosWa.js';
globalThis.__xeryuuNokosWa = nokosWa;

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "nokospaybalance":
{
    const env = { conn, m, prefix, replyV1, sendWaListMenu, isCreator, pushname, mess, notifyOwner: notifyWaPurchaseOwner }
    const token = String(args[0] || '').trim().toUpperCase()
    if (!token) return replyV1(\`Contoh: \${prefix}nokospaybalance TOKEN\`)
    return await globalThis.__xeryuuNokosWa.buyByToken(env, token, 'NOKOS')
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:nokospaybalance",
  commands: ["nokospaybalance"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
