import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "hangman",
  commands: ["hm"],
  sourceFile: "plugins/game/hangman.js"
});
