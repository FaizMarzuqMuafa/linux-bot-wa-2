import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default withAIImageSupport(createLegacyHandlerPlugin({
  name: "ai-epsilon",
  commands: ["epsilon"],
  sourceFile: "plugins/ai/aiEpsilon.js",
}));
