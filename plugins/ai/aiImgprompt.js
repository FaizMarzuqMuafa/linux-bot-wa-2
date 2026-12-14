import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default withAIImageSupport(createLegacyHandlerPlugin({
  name: "ai-imgprompt",
  commands: ["imgprompt"],
  sourceFile: "plugins/ai/aiImgprompt.js",
}));
