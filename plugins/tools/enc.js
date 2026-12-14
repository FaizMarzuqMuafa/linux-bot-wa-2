import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "enc",
  commands: ["encrypt", "enc"],
  sourceFile: "plugins/tools/enc.js",
});
