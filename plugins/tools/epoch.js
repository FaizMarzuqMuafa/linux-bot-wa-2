import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "epoch",
  commands: ["unixtime"],
  sourceFile: "plugins/tools/epoch.js"
});
