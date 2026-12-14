import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default withAIImageSupport(createLegacyHandlerPlugin({
  name: "ai-upscaler",
  commands: ["upscale"],
  sourceFile: "plugins/ai/aiUpscaler.js",
}));
