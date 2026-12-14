import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:wink",
  commands: ["wink"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
