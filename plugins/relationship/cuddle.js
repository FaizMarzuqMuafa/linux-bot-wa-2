import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:cuddle",
  commands: ["cuddle"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
