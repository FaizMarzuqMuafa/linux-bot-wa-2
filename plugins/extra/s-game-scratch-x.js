import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "extra:game/scratch-x",
  commands: ["gosok", "kartugosok"],
  sourceFile: "plugins/game/scratch-x.js"
});
