import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-fotolive",
  commands: ["fotolive"],
  sourceFile: "plugins/tools/toolsFotolive.js",
});
