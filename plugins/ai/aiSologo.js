import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default withAIImageSupport(createLegacyHandlerPlugin({
  name: 'ai-sologo',
  commands: ["sologo"],
  sourceFile: 'plugins/ai/aiSologo.js'
}));
