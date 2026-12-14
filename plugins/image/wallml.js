import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:wallml",
  commands: ["wallml"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
