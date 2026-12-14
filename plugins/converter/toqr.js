import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:toqr",
  commands: ["toqr"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
