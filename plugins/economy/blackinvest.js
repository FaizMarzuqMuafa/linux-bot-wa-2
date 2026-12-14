import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:blackinvest",
  commands: ["blackinvest"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
