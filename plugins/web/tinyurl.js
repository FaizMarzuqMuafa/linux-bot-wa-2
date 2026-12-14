import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:tinyurl",
  commands: ["tinyurl"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
