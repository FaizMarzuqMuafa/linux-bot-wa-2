import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:cuaca",
  commands: ["cuaca", "weather", "cekcuaca", "prakiraan"],
  execute: createXeryuuFeatureAdapter({
    name: "cuaca",
    commands: ["cuaca", "weather", "cekcuaca", "prakiraan"],
    sourceFile: "dunia/kumo.js",
  }),
};
