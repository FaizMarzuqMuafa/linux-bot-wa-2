import { createXeryuuPlugin } from '../../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "pastebin",
  commands: ["pastebin"],
  sourceFile: "plugins/xeryuuModules/tools/oGetpaste.js"
});
