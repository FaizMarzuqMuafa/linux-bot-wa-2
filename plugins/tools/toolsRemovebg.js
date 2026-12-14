import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-removebg",
  commands: ["rbg"],
  sourceFile: "plugins/tools/toolsRemovebg.js",
});
