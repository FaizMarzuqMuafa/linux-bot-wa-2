import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:poker3",
  commands: ["poker3"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
