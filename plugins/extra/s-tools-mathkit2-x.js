import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "extra:tools/mathkit2-x",
  commands: ["prima", "akar", "pangkat", "logaritma", "trigono", "derajat"],
  sourceFile: "plugins/tools/mathkit2-x.js"
});
