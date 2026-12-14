import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:lick",
  commands: ["lick"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
