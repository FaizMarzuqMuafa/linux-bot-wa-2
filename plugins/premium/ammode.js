import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "am-mode",
  commands: ["ammode"],
  sourceFile: "plugins/group/GroupAmmode.js",
  persistAfter: true,
});
