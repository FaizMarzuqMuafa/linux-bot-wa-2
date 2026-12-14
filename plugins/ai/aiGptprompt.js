import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default withAIImageSupport(createLegacyHandlerPlugin({
  name: "ai-gptprompt",
  commands: ["gptprompt"],
  sourceFile: "plugins/ai/aiGptprompt.js",
}));
