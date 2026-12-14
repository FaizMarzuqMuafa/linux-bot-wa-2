import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "mock",
  commands: ["mock"],
  sourceFile: "plugins/tools/mock.js"
});
