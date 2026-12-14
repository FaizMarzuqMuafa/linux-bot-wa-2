import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:bite",
  commands: ["bite"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
