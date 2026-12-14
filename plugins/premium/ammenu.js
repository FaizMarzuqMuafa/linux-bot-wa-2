import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "am-menu",
  commands: ["ammenu"],
  sourceFile: "plugins/group/GroupMenuam.js",
});
