import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-tourl",
  commands: ["tolink", "upload"],
  sourceFile: "plugins/tools/toolsTourl.js",
});
