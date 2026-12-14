import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:funfeed",
  commands: ["funfeed"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
