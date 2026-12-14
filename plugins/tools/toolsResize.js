import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-resize",
  commands: ["resize"],
  sourceFile: "plugins/tools/toolsResize.js",
});
