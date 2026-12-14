import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:boneka",
  commands: ["boneka"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
