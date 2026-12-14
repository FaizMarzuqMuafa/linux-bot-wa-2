import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-cap",
  commands: ["caption"],
  sourceFile: "plugins/tools/toolsCap.js",
});
