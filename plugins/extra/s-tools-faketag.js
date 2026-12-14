import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "extra:tools/faketag",
  commands: ["faketag", "ftag"],
  sourceFile: "plugins/tools/faketag.js"
});
