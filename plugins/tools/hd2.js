import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "hd2",
  commands: ["hdv"],
  sourceFile: "plugins/tools/hd2.js",
});
