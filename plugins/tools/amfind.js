import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "amfind",
  commands: ["amfind"],
  sourceFile: "plugins/tools/amfind.js",
});
