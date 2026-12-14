import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:fliptext",
  commands: ["fliptext"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
