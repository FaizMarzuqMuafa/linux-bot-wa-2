import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "compressvid",
  commands: ["compress", "compressvid"],
  sourceFile: "plugins/tools/compressvid.js",
});
