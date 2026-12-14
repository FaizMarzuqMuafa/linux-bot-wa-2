import { createXeryuuPlugin } from '../../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "colorblock",
  commands: ["colorblock", "colorblockpuzzle"],
  sourceFile: "plugins/xeryuuModules/game/colorBlockPuzzle.js"
});
