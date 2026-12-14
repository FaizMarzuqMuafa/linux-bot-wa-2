import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default withAIImageSupport(createLegacyHandlerPlugin({
  name: "ai-nanobana",
  commands: ["editimage", "nanobanana"],
  sourceFile: "plugins/ai/aiNanobana.js",
}));
