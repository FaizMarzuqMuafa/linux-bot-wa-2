import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:pick",
  commands: ["pick"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
