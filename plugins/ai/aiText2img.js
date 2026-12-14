import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default withAIImageSupport(createLegacyHandlerPlugin({
  name: "ai-text2img",
  commands: ["aiimg"],
  sourceFile: "plugins/ai/aiText2img.js",
}));
