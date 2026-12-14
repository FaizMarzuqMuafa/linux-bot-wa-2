import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:slap",
  commands: ["slap"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
