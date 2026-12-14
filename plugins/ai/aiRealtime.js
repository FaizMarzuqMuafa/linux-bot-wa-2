import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default withAIImageSupport(createLegacyHandlerPlugin({
  name: "ai-realtime",
  commands: ["airealtime"],
  sourceFile: "plugins/ai/aiRealtime.js",
}));
