import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:foxgirl",
  commands: ["foxgirl"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
