import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:cutecheck",
  commands: ["cutecheck"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
