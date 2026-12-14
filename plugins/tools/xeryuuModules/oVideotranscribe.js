import { createXeryuuPlugin } from '../../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "videotranscribe",
  commands: ["videotranscribe"],
  sourceFile: "plugins/xeryuuModules/tools/oVideotranscribe.js"
});
