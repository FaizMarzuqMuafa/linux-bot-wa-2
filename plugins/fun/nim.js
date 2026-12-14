import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:nim",
  commands: ["nim", "gamenim", "ambilbatu"],
  execute: createXeryuuFeatureAdapter({
    name: "nim",
    commands: ["nim", "gamenim", "ambilbatu"],
    sourceFile: "fun/nim.js",
  }),
};
