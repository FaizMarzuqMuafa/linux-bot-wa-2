import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:wallphone",
  commands: ["wallphone"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
