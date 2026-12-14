import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default withAIImageSupport(createLegacyHandlerPlugin({
  name: "ai-muslimai",
  commands: ["muslim-ai"],
  sourceFile: "plugins/ai/aiMuslimai.js",
}));
