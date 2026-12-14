import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:tagadmin",
  commands: ["tagadmin"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
