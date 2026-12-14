import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:dogwoof",
  commands: ["dogwoof"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
