import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "extra:channel/reactch",
  commands: ["rchv2"],
  sourceFile: "plugins/channel/reactch.js"
});
