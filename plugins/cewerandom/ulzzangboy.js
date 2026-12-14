import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:ulzzangboy",
  commands: ["ulzzangboy"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
