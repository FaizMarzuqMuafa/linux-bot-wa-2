import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "ramalkeberuntungan":
{
    return replyV1(funMenu.luck(pushname))
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:ramalkeberuntungan",
  commands: ["ramalkeberuntungan"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
