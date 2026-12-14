import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:fitnah",
  commands: ["fitnah"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
