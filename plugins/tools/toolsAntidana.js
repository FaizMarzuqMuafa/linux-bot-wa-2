import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-antidana",
  commands: ["antidana"],
  sourceFile: "plugins/tools/toolsAntidana.js",
});
