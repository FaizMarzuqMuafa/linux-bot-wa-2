import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "json",
  commands: ["jsonmin"],
  sourceFile: "plugins/tools/jsonfmt.js"
});
