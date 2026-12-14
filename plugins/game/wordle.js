import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "wordle",
  commands: ["wordle"],
  sourceFile: "plugins/game/wordle.js"
});
