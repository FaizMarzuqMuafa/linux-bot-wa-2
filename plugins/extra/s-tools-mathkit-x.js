import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "extra:tools/mathkit-x",
  commands: ["faktor", "kombinasi", "permutasi", "fibonacci"],
  sourceFile: "plugins/tools/mathkit-x.js"
});
