import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "amprem-send-verif",
  commands: ["amprem-send", "amprem-verif"],
  sourceFile: "plugins/premium/amprem2.js",
});
