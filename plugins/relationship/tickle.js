import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:tickle",
  commands: ["tickle"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
