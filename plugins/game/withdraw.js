import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "withdraw",
  commands: ["withdraw"],
  sourceFile: "plugins/game/withdraw.js"
});
