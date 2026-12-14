import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:smile",
  commands: ["smile"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
