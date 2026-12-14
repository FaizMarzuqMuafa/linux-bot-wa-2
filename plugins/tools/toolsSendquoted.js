import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-sendquoted",
  commands: ["quoted", "q"],
  sourceFile: "plugins/tools/toolsSendquoted.js",
});
