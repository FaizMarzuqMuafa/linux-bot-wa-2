import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:randomboy",
  commands: ["randomboy"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
