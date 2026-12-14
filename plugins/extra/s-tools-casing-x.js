import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "extra:tools/casing-x",
  commands: ["hurufbesar", "hurufkecil", "titlecase"],
  sourceFile: "plugins/tools/casing-x.js"
});
