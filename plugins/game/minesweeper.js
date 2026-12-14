import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "ms",
  commands: ["ms", "minesweeper"],
  sourceFile: "plugins/game/minesweeper.js"
});
