import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:highfive",
  commands: ["highfive"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
