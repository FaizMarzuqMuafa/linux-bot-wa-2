import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:poke",
  commands: ["poke"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
