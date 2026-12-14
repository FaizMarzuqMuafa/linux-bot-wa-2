import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:portofolio",
  commands: ["portofolio"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
