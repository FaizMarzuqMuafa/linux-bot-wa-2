import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:smug",
  commands: ["smug"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
