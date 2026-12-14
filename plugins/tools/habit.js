import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "habit",
  commands: ["streak"],
  sourceFile: "plugins/tools/habit.js"
});
