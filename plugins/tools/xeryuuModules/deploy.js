import { createXeryuuPlugin } from '../../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "deploy",
  commands: ["deploy"],
  sourceFile: "plugins/xeryuuModules/tools/deploy.js"
});
