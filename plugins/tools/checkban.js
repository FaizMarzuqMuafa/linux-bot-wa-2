import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "cekban",
  commands: ["cekban", "checkban"],
  sourceFile: "plugins/tools/checkban.js"
});
