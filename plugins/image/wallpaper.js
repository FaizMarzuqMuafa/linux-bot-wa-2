import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:wallpaper",
  commands: ["wallpaper"],
  delegates: ["v18-addons"],
  source: '',
  fallbackIfUnmatched: true
});
