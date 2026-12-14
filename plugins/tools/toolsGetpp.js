import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-getpp",
  commands: ["ppwa"],
  sourceFile: "plugins/tools/toolsGetpp.js",
});
