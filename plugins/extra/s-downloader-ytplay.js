import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "extra:downloader/ytplay",
  commands: ["ytp"],
  sourceFile: "plugins/downloader/ytplay.js"
});
