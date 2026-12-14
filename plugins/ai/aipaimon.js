import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default withAIImageSupport(createLegacyHandlerPlugin({
  name: "aipaimon",
  commands: ["paimon", "aipaimon"],
  sourceFile: "plugins/ai/aipaimon.js",
}));
