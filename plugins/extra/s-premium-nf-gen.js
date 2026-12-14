import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "extra:premium/nf-gen",
  commands: ["netflixgen", "nfgen"],
  sourceFile: "plugins/premium/nf-gen.js"
});
