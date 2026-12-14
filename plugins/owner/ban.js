import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "banlist",
  commands: ["banlist"],
  sourceFile: "plugins/owner/ban.js"
});
