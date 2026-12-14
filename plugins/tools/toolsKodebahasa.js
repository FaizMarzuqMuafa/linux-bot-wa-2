import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-kodebahasa",
  commands: ["kodebahasa"],
  sourceFile: "plugins/tools/toolsKodebahasa.js",
});
