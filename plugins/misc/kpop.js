import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:kpop",
  commands: ["kpop"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
