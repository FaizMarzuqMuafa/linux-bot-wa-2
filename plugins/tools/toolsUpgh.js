import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-upgh",
  commands: ["uploadgh", "tourlgh"],
  sourceFile: "plugins/tools/toolsUpgh.js",
});
