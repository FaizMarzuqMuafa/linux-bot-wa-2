import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-enc",
  commands: ["enc2"],
  sourceFile: "plugins/tools/toolsEnc.js",
});
