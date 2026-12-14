import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:hornycheck",
  commands: ["hornycheck"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
