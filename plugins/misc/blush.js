import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:blush",
  commands: ["blush"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
