import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default withAIImageSupport(createLegacyHandlerPlugin({
  name: "ai-ghibli",
  commands: ["ghibli"],
  sourceFile: "plugins/ai/aiGhibli.js",
}));
