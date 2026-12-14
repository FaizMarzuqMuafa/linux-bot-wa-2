import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:dbinary",
  commands: ["dbinary"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
