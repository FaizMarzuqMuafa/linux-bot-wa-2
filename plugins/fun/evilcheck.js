import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:evilcheck",
  commands: ["evilcheck"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
