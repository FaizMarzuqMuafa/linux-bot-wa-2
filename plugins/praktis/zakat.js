import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:zakat",
  commands: ["zakat", "hitungzakat", "kalkulatorzakat"],
  execute: createXeryuuFeatureAdapter({
    name: "zakat",
    commands: ["zakat", "hitungzakat", "kalkulatorzakat"],
    sourceFile: "praktis/zakat.js",
  }),
};
