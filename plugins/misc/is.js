import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:is",
  commands: ["is"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
