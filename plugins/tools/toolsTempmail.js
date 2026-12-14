import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-tempmail",
  commands: ["tempmail", "cekmail", "pesanmail"],
  sourceFile: "plugins/tools/toolsTempmail.js",
});
