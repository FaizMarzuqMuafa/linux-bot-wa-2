import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:profilepic",
  commands: ["profilepic"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
