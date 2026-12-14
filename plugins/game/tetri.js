import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "tetri",
  commands: ["tetri"],
  sourceFile: "plugins/game/tetris.js"
});
