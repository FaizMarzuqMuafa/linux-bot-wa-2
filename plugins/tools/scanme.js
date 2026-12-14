import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:scanme",
  commands: ["scanme"],
  delegates: ["core-utility-tools"],
  source: '',
  fallbackIfUnmatched: true
});
