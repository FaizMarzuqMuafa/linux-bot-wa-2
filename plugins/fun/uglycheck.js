import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:uglycheck",
  commands: ["uglycheck"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
