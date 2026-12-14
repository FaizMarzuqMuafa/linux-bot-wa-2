import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:bully",
  commands: ["bully"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
