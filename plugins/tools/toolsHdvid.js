import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-hdvid",
  commands: ["hdvideo"],
  sourceFile: "plugins/tools/toolsHdvid.js",
});
