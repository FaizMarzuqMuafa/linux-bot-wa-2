import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:heist",
  commands: ["heist"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
