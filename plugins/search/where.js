import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:where",
  commands: ["where"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
