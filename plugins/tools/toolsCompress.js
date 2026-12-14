import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-compress",
  commands: ["compress2"],
  sourceFile: "plugins/tools/toolsCompress.js",
});
