import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default withAIImageSupport(createLegacyHandlerPlugin({
  name: "chatgpt2",
  commands: ["chatgpt2"],
  sourceFile: "plugins/ai/autogpt chat.js",
  overrideCommand: "chatgpt2",
}));
