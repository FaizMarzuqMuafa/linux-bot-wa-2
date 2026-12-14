import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';
import nokosWa from '../../library/nokosWa.js';
globalThis.__xeryuuNokosWa = nokosWa;

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "nokosorder":
{
    const env = { conn, m, prefix, replyV1, sendWaListMenu, isCreator, pushname, mess, notifyOwner: notifyWaPurchaseOwner }
    const first = String(args[0] || '')
    const hasServer = /^server/i.test(first)
    const service = String((hasServer ? args[1] : args[0]) || global.nokosConfig?.defaultService || 'wa')
    const country = hasServer ? args[2] : args[1]
    const legacyProvider = String(!hasServer ? (args[3] || args[2] || '') : '')
    const serverId = hasServer ? first : (/^server\\w*[:@]/i.test(legacyProvider) ? legacyProvider.split(/[:@]/)[0] : '')
    const legacySelling = /^server\\w*@(\\d+)$/i.test(legacyProvider) ? legacyProvider.split('@')[1] : ''
    return await globalThis.__xeryuuNokosWa.order(env, serverId, service, country, hasServer ? args[3] : legacySelling)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:nokosorder",
  commands: ["nokosorder"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
