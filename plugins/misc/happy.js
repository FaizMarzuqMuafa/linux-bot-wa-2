import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:happy",
  commands: ["happy"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
