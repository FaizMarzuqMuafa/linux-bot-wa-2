import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:lizardpic",
  commands: ["lizardpic"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
