import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default withAIImageSupport(createLegacyHandlerPlugin({
  name: "ai-petimg",
  commands: ["petimg", "petvid"],
  sourceFile: "plugins/ai/aiPetimg.js",
}));
