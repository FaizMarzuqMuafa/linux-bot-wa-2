import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-qrcode",
  commands: ["qrcode"],
  sourceFile: "plugins/tools/toolsQrcode.js",
});
