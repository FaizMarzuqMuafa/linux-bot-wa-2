import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:ytsearch",
  commands: ["ytsearch"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
