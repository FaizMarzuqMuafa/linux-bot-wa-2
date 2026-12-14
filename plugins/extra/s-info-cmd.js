import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "extra:info/cmd",
  commands: ["cmd", "cekcmd", "caricmd"],
  sourceFile: "plugins/info/cmd.js"
});
