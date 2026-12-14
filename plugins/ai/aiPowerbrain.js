import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default withAIImageSupport(createLegacyHandlerPlugin({
  name: "ai-powerbrain",
  commands: ["powerbrain"],
  sourceFile: "plugins/ai/aiPowerbrain.js",
}));
