import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:anime",
  commands: ["anime"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
