import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:happymod",
  commands: ["happymod"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
