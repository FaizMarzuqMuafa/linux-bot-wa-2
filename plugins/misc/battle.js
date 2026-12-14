import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:battle",
  commands: ["battle"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
