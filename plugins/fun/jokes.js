import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "jokes",
  commands: ["jokes"],
  sourceFile: "plugins/fun/jokes.js"
});
