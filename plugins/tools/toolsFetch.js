import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-fetch",
  commands: ["fetch", "get"],
  sourceFile: "plugins/tools/toolsFetch.js",
});
