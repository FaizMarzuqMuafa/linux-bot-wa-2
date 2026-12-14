import { createXeryuuPlugin } from '../../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "resetdb",
  commands: ["resetdb"],
  sourceFile: "plugins/xeryuuModules/owner/resetdb.js"
});
