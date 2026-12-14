import { createXeryuuPlugin } from '../../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "custompayment",
  commands: ["custompayment"],
  sourceFile: "plugins/xeryuuModules/owner/custompayment.js"
});
