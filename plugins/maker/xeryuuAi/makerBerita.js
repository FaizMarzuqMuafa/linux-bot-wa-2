import { createXeryuuPlugin } from '../../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "berita",
  commands: ["beritamaker"],
  sourceFile: "plugins/xeryuuAi/maker/makerBerita.js"
});
