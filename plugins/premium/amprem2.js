import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "amprem2-neonode",
  commands: ["amprem2", "ampremverify2", "ampverify"],
  sourceFile: "plugins/premium/amPremVerify.js",
});
