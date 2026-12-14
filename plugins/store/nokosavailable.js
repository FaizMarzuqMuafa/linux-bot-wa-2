import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';
import nokosWa from '../../library/nokosWa.js';
globalThis.__xeryuuNokosWa = nokosWa;

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "nokosavailable":
{
    const env = { conn, m, prefix, replyV1, sendWaListMenu, isCreator, pushname, mess, notifyOwner: notifyWaPurchaseOwner }
    const first = String(args[0] || '')
    const hasServer = /^server/i.test(first)
    const service = String((hasServer ? args[1] : args[0]) || global.nokosConfig?.defaultService || 'wa')
    return await globalThis.__xeryuuNokosWa.countries(env, hasServer ? first : '', service, hasServer ? args[2] : args[1])
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:nokosavailable",
  commands: ["nokosavailable"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
