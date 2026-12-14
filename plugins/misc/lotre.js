import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:lotre",
  commands: ["lotre"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
