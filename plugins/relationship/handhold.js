import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:handhold",
  commands: ["handhold"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
