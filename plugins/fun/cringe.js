import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:cringe",
  commands: ["cringe"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
