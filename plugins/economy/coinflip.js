import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "coinflip":
{
    return replyV1(funMenu.coinFlip())
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:coinflip",
  commands: ["coinflip"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
