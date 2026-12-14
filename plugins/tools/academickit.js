import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:academickit",
  commands: ["academickit"],
  execute: createXeryuuFeatureAdapter({
    name: "academickit",
    commands: ["academickit"],
    sourceFile: "tools/academickit.js",
  }),
};
