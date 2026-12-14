import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "extra:tools/cs-x",
  commands: ["channelsend", "cstatus"],
  sourceFile: "plugins/tools/cs-x.js"
});
