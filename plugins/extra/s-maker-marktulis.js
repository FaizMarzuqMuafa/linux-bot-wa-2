import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "extra:maker/marktulis",
  commands: ["marktulis", "tulismark", "markquote"],
  sourceFile: "plugins/maker/marktulis.js"
});
