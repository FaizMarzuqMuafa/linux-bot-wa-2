import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-source",
  commands: ["source"],
  sourceFile: "plugins/tools/toolsSource.js",
});
