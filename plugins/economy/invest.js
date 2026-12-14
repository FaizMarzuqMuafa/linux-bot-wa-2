import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:invest",
  commands: ["invest"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
