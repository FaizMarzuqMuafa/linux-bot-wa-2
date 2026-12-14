import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "extra:tools/cscheck-x",
  commands: ["ccheck", "channelcheck"],
  sourceFile: "plugins/tools/cscheck-x.js"
});
