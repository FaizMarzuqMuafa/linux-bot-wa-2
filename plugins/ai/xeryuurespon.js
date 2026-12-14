import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

const plugin = createLegacyHandlerPlugin({
  name: 'waguri',
  commands: ["waguri"],
  sourceFile: 'plugins/ai/xeryuurespon.js'
});

plugin.help = ['waguri <on/off/status>', 'privateai <on/off/status>'];
plugin.tags = ['ai'];
plugin.category = 'ai';

export default withAIImageSupport(plugin);
