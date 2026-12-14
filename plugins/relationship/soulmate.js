import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:soulmate",
  commands: ["soulmate"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
