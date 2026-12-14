import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:hacking",
  commands: ["hacking"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
