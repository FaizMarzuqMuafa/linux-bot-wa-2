import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:goose",
  commands: ["goose"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
