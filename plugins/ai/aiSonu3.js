import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default withAIImageSupport(createLegacyHandlerPlugin({
  name: "ai-sonu3",
  commands: ["sonu3"],
  sourceFile: "plugins/ai/aiSonu3.js",
}));
