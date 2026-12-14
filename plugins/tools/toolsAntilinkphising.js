import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-antilinkphising",
  commands: ["antiphising"],
  sourceFile: "plugins/tools/toolsAntilinkphising.js",
});
