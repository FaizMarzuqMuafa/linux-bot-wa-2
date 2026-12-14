import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:hug",
  commands: ["hug"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
