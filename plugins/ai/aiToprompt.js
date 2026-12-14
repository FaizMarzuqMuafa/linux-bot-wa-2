import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default withAIImageSupport(createLegacyHandlerPlugin({
  name: "ai-toprompt",
  commands: ["imageprompt"],
  sourceFile: "plugins/ai/aiToprompt.js",
}));
