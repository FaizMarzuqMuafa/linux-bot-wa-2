import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "tools-readviewonce",
  commands: ["rvo", "rvo2", "readviewonce", "readviewonce2", "readvo", "bukavo", "lihatvo", "viewonce", "vv", "vo", "read"],
  sourceFile: "plugins/tools/toolsReadviewonce.js",
});
