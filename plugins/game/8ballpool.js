import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:8ballpool",
  commands: ["8ballpool"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
