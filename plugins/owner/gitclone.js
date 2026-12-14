import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:gitclone",
  commands: ["gitclone"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
