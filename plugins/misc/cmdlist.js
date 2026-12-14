import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:allmenu",
  commands: ["semuamenu", "listcmd", "fitur", "listfitur", "katalog"],
  execute: createXeryuuFeatureAdapter({
    name: "allmenu",
    commands: ["semuamenu", "listcmd", "fitur", "listfitur", "katalog"],
    sourceFile: "main/cmdlist.js",
  }),
};
