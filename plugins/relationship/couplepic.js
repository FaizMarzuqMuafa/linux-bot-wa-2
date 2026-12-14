import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:couplepic",
  commands: ["couplepic"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
