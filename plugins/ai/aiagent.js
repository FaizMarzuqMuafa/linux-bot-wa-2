import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default withAIImageSupport(createLegacyHandlerPlugin({
  name: "aiagent",
  commands: ["agent", "aiagent"],
  sourceFile: "plugins/ai/aiagent.js",
}));
