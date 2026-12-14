import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "fortune",
  commands: ["fortune"],
  sourceFile: "plugins/fun/fortune.js"
});
