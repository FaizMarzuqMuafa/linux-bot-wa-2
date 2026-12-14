import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:dogcheck",
  commands: ["dogcheck"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
