import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-whatmusic",
  commands: ["whatmusic", "songfinder"],
  sourceFile: "plugins/tools/toolsWhatmusic.js",
});
