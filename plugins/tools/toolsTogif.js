import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-togif",
  commands: ["webp2mp4"],
  sourceFile: "plugins/tools/toolsTogif.js",
});
