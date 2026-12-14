import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "ttnotif",
  commands: ["ttnotif"],
  sourceFile: "plugins/tools/ttnotif.js",
});
