import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "extra:tools/hash-x",
  commands: ["checksum"],
  sourceFile: "plugins/tools/hash-x.js"
});
