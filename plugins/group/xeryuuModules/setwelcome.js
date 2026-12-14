import { createXeryuuPlugin } from '../../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "customwelcome",
  commands: ["customwelcome"],
  sourceFile: "plugins/xeryuuModules/group/setwelcome.js"
});
