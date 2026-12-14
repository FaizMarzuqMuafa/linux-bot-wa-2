import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:react",
  commands: ["react"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
