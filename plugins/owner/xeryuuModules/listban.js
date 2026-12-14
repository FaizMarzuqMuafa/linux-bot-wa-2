import { createXeryuuPlugin } from '../../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "listban",
  commands: ["listbanned"],
  sourceFile: "plugins/xeryuuModules/owner/listban.js"
});
