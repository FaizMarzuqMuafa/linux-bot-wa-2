import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:can",
  commands: ["can"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
