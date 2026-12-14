import { createXeryuuPlugin } from '../../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "ocr",
  commands: ["totext"],
  sourceFile: "plugins/xeryuuModules/tools/ocr.js"
});
