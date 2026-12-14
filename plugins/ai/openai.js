import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default withAIImageSupport(createLegacyHandlerPlugin({
  name: "anya-openai-chat",
  commands: ["openai"],
  sourceFile: "plugins/ai/autogpt chat.js",
}));
