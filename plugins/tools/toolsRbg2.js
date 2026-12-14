import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-rbg2",
  commands: ["removebg2"],
  sourceFile: "plugins/tools/toolsRbg2.js",
});
