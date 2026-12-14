import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-8upload",
  commands: ["8upload"],
  sourceFile: "plugins/tools/tools8upload.js",
});
