import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:paustad",
  commands: ["paustad"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
