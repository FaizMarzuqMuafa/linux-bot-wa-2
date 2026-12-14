import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "extra:search/amfind",
  commands: ["jh-amfind"],
  sourceFile: "plugins/search/amfind.js"
});
