import { createXeryuuPlugin } from '../../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "simulasi",
  commands: ["simulasi", "simulate"],
  sourceFile: "plugins/xeryuuAi/owner/ownerSimulate.js"
});
