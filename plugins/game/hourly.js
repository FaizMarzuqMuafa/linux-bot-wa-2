import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "hourly",
  commands: ["hourly"],
  sourceFile: "plugins/game/hourly.js"
});
