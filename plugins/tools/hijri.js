import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "hijri",
  commands: ["hijriyah"],
  sourceFile: "plugins/tools/hijri.js"
});
