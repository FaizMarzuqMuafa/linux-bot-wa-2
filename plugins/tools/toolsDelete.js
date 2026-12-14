import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-delete",
  commands: ["erase"],
  sourceFile: "plugins/tools/toolsDelete.js",
});
