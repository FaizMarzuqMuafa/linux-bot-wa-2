import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "extra:tools/encoders-x",
  commands: ["unhex", "caesar", "urlencode", "urldecode"],
  sourceFile: "plugins/tools/encoders-x.js"
});
