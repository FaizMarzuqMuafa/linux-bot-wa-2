import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "extra:anime/animesearch",
  commands: ["alqsearch", "alqcari", "alqdl", "alqunduh"],
  sourceFile: "plugins/anime/animesearch.js"
});
