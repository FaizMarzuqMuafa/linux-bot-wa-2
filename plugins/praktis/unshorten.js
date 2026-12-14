import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:unshorten",
  commands: ["unshorten", "expandurl", "bukalink", "cekredirect"],
  execute: createXeryuuFeatureAdapter({
    name: "unshorten",
    commands: ["unshorten", "expandurl", "bukalink", "cekredirect"],
    sourceFile: "praktis/unshorten.js",
  }),
};
