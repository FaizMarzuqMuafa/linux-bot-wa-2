import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:tiru",
  commands: ["tiru", "tiruon", "tiruoff", "tirustat", "meniru"],
  execute: createXeryuuFeatureAdapter({
    name: "tiru",
    commands: ["tiru", "tiruon", "tiruoff", "tirustat", "meniru"],
    sourceFile: "ajaib/tiru.js",
  }),
};
