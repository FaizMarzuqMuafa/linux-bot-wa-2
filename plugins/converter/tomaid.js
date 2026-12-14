import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:tomaid",
  commands: ["tomaid"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
