import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "fakegc-ios",
  commands: ["fakegc"],
  sourceFile: "plugins/maker/fakegc.js"
});
