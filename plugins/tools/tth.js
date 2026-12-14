import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tth",
  commands: ["tth"],
  sourceFile: "plugins/tools/tth.js",
});
