import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:listonline",
  commands: ["listonline"],
  delegates: ["core-utility-tools"],
  source: '',
  fallbackIfUnmatched: true
});
