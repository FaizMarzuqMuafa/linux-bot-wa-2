import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:awoo",
  commands: ["awoo"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
