import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:nom",
  commands: ["nom"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
