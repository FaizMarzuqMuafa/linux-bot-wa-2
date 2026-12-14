import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:handsomecheck",
  commands: ["handsomecheck"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
