import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:mystats",
  commands: ["mystats"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
