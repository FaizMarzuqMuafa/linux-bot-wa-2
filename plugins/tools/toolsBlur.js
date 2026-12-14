import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-blur",
  commands: ["blur"],
  sourceFile: "plugins/tools/toolsBlur.js",
});
