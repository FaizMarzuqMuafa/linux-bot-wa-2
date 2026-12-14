import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "toptv",
  commands: ["toptv"],
  sourceFile: "plugins/tools/toptv.js",
});
