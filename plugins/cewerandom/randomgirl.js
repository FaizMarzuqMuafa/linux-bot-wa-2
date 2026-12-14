import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:randomgirl",
  commands: ["randomgirl"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
