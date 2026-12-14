import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';
import nokosWa from '../../library/nokosWa.js';
globalThis.__xeryuuNokosWa = nokosWa;

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "nokosservice":
{
    const env = { conn, m, prefix, replyV1, sendWaListMenu, isCreator, pushname, mess, notifyOwner: notifyWaPurchaseOwner }
    const first = String(args[0] || '')
    const hasServer = /^server/i.test(first)
    return await globalThis.__xeryuuNokosWa.services(env, hasServer ? first : '', hasServer ? args[1] : args[0])
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:nokosservice",
  commands: ["nokosservice"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
