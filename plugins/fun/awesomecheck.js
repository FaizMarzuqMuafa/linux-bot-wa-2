import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:awesomecheck",
  commands: ["awesomecheck"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
