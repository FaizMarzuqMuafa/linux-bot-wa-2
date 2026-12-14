import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-toimg",
  commands: ["toimg"],
  sourceFile: "plugins/tools/toolsToimg.js",
});
