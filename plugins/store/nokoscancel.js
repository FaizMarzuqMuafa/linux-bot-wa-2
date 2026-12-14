import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';
import nokosWa from '../../library/nokosWa.js';
globalThis.__xeryuuNokosWa = nokosWa;

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "nokoscancel":
{
    const env = { conn, m, prefix, replyV1, sendWaListMenu, isCreator, pushname, mess, notifyOwner: notifyWaPurchaseOwner }
    return await globalThis.__xeryuuNokosWa.cancel(env, args[0])
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:nokoscancel",
  commands: ["nokoscancel"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
