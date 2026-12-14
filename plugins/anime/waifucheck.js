import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:waifucheck",
  commands: ["waifucheck"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
