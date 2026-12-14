import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "sprem",
  commands: ["sprem"],
  sourceFile: "plugins/tools/sprem.js",
});
