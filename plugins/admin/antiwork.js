import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:antiwork",
  commands: ["antiwork"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
