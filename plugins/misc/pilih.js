import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "pilih":
{
    return replyV1(funMenu.pickOption(text))
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:pilih",
  commands: ["pilih"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
