import { createXeryuuPlugin } from '../../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "txt2qr",
  commands: ["txt2qr"],
  sourceFile: "plugins/xeryuuModules/tools/txt2qr.js"
});
