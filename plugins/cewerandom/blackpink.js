import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:blackpink",
  commands: ["blackpink"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
