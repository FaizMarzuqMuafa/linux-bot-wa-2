import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:how",
  commands: ["how"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
