import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "nftoken",
  commands: ["nftoken"],
  sourceFile: "plugins/tools/nftoken.js",
});
