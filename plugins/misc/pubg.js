import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:pubg",
  commands: ["pubg"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
