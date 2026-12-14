import { createXeryuuPlugin } from '../../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "transkrip",
  commands: ["speechtotext"],
  sourceFile: "plugins/xeryuuModules/tools/oTranskrip.js"
});
