import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default withAIImageSupport(createLegacyHandlerPlugin({
  name: "ai-jadikomik",
  commands: ["jadikomik"],
  sourceFile: "plugins/ai/aiJadikomik.js",
}));
