import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-tomp3",
  commands: ["tomp3", "mp3"],
  sourceFile: "plugins/tools/toolsTomp3.js",
});
