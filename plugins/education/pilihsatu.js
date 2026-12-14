import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "pilihsatu":
{
    return replyV1(funMenu.wouldYouRather())
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:pilihsatu",
  commands: ["pilihsatu"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
