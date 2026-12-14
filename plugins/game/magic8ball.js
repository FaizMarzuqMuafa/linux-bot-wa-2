import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "magic8ball":
{
    return replyV1(funMenu.eightBall(text))
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:magic8ball",
  commands: ["magic8ball"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
