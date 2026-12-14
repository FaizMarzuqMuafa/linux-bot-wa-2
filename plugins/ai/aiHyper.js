import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default withAIImageSupport(createLegacyHandlerPlugin({
  name: "ai-hyper",
  commands: ["aihyper"],
  sourceFile: "plugins/ai/aiHyper.js",
}));
