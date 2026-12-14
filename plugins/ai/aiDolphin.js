import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default withAIImageSupport(createLegacyHandlerPlugin({
  name: "ai-dolphin",
  commands: ["dolphin"],
  sourceFile: "plugins/ai/aiDolphin.js",
}));
