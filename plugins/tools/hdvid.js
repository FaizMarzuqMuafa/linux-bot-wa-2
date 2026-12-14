import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "enhancevid",
  commands: ["enhancevid", "hdvid"],
  sourceFile: "plugins/tools/hdvid.js"
});
