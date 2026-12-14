import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-tiktokboost",
  commands: ["tiktokboost"],
  sourceFile: "plugins/tools/toolsTiktokboost.js",
});
