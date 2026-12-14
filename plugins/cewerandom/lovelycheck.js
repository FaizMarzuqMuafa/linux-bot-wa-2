import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:lovelycheck",
  commands: ["lovelycheck"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
