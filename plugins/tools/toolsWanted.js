import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-wanted",
  commands: ["wanted"],
  sourceFile: "plugins/tools/toolsWanted.js",
});
