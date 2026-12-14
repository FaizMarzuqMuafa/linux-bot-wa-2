import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:lesbiancheck",
  commands: ["lesbiancheck"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
