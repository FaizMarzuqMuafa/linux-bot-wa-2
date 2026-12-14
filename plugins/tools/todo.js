import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "todo",
  commands: ["daftartugas"],
  sourceFile: "plugins/tools/todo.js"
});
