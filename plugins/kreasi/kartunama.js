import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:kartunama",
  commands: ["kartunama", "namecard", "bizcard", "kartubisnis"],
  execute: createXeryuuFeatureAdapter({
    name: "kartunama",
    commands: ["kartunama", "namecard", "bizcard", "kartubisnis"],
    sourceFile: "kreasi/kartunama.js",
  }),
};
