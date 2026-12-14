import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default withAIImageSupport(createLegacyHandlerPlugin({
  name: "toai",
  commands: ["toai", "toaisticker"],
  sourceFile: "plugins/ai/toai.js",
}));
