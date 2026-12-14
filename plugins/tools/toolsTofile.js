import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-tofile",
  commands: ["tofile"],
  sourceFile: "plugins/tools/toolsTofile.js",
});
