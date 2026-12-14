import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default withAIImageSupport(createLegacyHandlerPlugin({
  name: "ai-nsfwcheck",
  commands: ["nsfwcheck"],
  sourceFile: "plugins/ai/aiNsfwcheck.js",
}));
