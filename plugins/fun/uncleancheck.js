import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:uncleancheck",
  commands: ["uncleancheck"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
