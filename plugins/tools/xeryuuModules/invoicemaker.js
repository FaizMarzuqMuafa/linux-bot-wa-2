import { createXeryuuPlugin } from '../../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "invoicemaker",
  commands: ["invoicemaker"],
  sourceFile: "plugins/xeryuuModules/tools/invoicemaker.js"
});
