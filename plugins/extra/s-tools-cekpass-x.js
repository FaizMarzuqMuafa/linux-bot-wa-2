import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "extra:tools/cekpass-x",
  commands: ["passstrength", "kekuatansandi"],
  sourceFile: "plugins/tools/cekpass-x.js"
});
