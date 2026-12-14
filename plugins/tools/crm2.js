import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "crm2",
  commands: ["crm2", "crm-snipp"],
  sourceFile: "plugins/tools/crm2.js",
});
