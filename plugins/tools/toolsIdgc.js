import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-idgc",
  commands: ["cekidgc"],
  sourceFile: "plugins/tools/toolsIdgc.js",
});
