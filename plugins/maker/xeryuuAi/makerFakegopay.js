import { createXeryuuPlugin } from '../../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "fgopay",
  commands: ["fgopay", "fakegopay"],
  sourceFile: "plugins/xeryuuAi/maker/makerFakegopay.js"
});
