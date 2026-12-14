import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:lesbicheck",
  commands: ["lesbicheck"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
