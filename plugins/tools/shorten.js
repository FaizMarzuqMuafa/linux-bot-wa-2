import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "shorten",
  commands: ["shorten"],
  sourceFile: "plugins/tools/shorten.js"
});
