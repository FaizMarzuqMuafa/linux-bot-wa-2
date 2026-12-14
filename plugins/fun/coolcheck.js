import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:coolcheck",
  commands: ["coolcheck"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
