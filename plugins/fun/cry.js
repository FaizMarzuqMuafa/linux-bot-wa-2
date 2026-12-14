import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:cry",
  commands: ["cry"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
