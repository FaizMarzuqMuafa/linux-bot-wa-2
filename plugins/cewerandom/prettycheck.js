import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:prettycheck",
  commands: ["prettycheck"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
