import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "voice",
  commands: ["voice", "vn", "ptt"],
  sourceFile: "plugins/tools/voice.js",
});
