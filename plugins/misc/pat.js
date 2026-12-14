import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:pat",
  commands: ["pat"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
