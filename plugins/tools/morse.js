import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "morse",
  commands: ["morse"],
  sourceFile: "plugins/tools/morse.js"
});
