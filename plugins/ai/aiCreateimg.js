import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default withAIImageSupport(createLegacyHandlerPlugin({
  name: "ai-createimg",
  commands: ["createimg"],
  sourceFile: "plugins/ai/aiCreateimg.js",
}));
