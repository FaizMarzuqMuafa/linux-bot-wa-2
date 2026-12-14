import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-barcode",
  commands: ["barcode"],
  sourceFile: "plugins/tools/toolsBarcode.js",
});
