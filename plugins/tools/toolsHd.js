import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-hd",
  commands: ["hdr"],
  sourceFile: "plugins/tools/toolsHd.js",
});
