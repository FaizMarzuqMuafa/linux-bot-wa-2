import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "extra:info/report",
  commands: ["lapor", "saran"],
  sourceFile: "plugins/info/report.js"
});
