import { createXeryuuPlugin } from '../../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "slowmode",
  commands: ["setslowmode"],
  sourceFile: "plugins/xeryuuModules/group/slowmode.js"
});
