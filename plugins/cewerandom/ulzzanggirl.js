import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:ulzzanggirl",
  commands: ["ulzzanggirl"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
