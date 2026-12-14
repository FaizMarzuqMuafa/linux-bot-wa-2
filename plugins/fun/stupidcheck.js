import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:stupidcheck",
  commands: ["stupidcheck"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
