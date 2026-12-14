import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:cat",
  commands: ["cat"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
