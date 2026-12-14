import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:dance",
  commands: ["dance"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
