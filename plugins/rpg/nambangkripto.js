import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = ``;

export default createLegacyCommandPlugin({
  name: "command:nambangkripto",
  commands: ["nambangkripto"],
  delegates: ["rpg-fun"],
  source: '',
  fallbackIfUnmatched: true
});
