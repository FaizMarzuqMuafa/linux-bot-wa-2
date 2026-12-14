import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:jualkripto",
  commands: ["jualkripto"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
