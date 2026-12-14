import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "lottery",
  commands: ["lottery"],
  sourceFile: "plugins/game/lotre.js"
});
