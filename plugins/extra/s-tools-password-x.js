import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "extra:tools/password-x",
  commands: ["genpass"],
  sourceFile: "plugins/tools/password-x.js"
});
