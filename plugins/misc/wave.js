import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:wave",
  commands: ["wave"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
