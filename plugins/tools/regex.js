import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "regex",
  commands: ["regextest"],
  sourceFile: "plugins/tools/regex.js"
});
