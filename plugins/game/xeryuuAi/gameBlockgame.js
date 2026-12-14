import { createXeryuuPlugin } from '../../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "blockblast",
  commands: ["blockblast", "blockgame"],
  sourceFile: "plugins/xeryuuAi/game/gameBlockgame.js"
});
