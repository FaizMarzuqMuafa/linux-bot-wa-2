import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:gaycheck",
  commands: ["gaycheck"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
