import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:smartcheck",
  commands: ["smartcheck"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
