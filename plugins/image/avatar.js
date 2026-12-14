import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:avatar",
  commands: ["avatar"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
