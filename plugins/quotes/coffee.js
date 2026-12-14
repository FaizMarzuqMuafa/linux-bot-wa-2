import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:coffee",
  commands: ["coffee"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
