import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:goosebird",
  commands: ["goosebird"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
