import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';
import nokosWa from '../../library/nokosWa.js';
globalThis.__xeryuuNokosWa = nokosWa;

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "nokos":
{
    const env = { conn, m, prefix, replyV1, sendWaListMenu, isCreator, pushname, mess, notifyOwner: notifyWaPurchaseOwner }
    return await globalThis.__xeryuuNokosWa.servers(env)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:nokos",
  commands: ["nokos"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
