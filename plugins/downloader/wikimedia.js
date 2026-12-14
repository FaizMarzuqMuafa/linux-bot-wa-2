import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:wikimedia",
  commands: ["wikimedia"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
