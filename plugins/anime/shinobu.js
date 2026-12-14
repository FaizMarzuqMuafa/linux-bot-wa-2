import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:shinobu",
  commands: ["shinobu"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
