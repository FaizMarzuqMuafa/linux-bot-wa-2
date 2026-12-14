import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:kiss",
  commands: ["kiss"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
