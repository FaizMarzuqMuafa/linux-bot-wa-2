import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "extra:info/botinfo",
  commands: ["stats"],
  sourceFile: "plugins/info/botinfo.js"
});
