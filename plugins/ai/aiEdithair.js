import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default withAIImageSupport(createLegacyHandlerPlugin({
  name: "ai-edithair",
  commands: ["edithair", "hairstyle"],
  sourceFile: "plugins/ai/aiEdithair.js",
}));
