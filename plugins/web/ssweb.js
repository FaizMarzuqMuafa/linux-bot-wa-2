import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "legacy-ssweb",
  commands: ["legacy-ssweb"],
  sourceFile: "plugins/tools/toolsSsweb.js",
  overrideCommand: "ssweb",
});
