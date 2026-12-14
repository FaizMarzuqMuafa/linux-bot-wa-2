import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:bomb",
  commands: ["bomb"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
