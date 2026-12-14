import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:belivga",
  commands: ["belivga"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
