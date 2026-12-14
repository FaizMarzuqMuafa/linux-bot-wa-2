import { createXeryuuPlugin } from '../../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "mahjong",
  commands: ["mahjong"],
  sourceFile: "plugins/xeryuuModules/game/mahjongShinobu.js"
});
