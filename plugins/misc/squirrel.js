import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:squirrel",
  commands: ["squirrel"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
