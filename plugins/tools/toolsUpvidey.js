import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-upvidey",
  commands: ["upvidey"],
  sourceFile: "plugins/tools/toolsUpvidey.js",
});
