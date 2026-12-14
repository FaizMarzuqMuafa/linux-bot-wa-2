import { createXeryuuPlugin } from '../../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "label",
  commands: ["label", "setlabel"],
  sourceFile: "plugins/xeryuuAi/owner/ownerSetlabel.js"
});
