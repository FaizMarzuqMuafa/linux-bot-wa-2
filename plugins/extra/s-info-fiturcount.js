import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "extra:info/fiturcount",
  commands: ["jumlahfitur", "statfitur"],
  sourceFile: "plugins/info/fiturcount.js"
});
