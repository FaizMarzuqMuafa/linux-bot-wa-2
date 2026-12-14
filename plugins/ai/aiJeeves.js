import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default withAIImageSupport(createLegacyHandlerPlugin({
  name: "ai-jeeves",
  commands: ["jeeves"],
  sourceFile: "plugins/ai/aiJeeves.js",
}));
