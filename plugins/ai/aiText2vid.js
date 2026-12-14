import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default withAIImageSupport(createLegacyHandlerPlugin({
  name: "ai-text2vid",
  commands: ["aivid"],
  sourceFile: "plugins/ai/aiText2vid.js",
}));
