import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:konverterlive",
  commands: ["konverterlive", "konversi", "satuan", "unitlive"],
  execute: createXeryuuFeatureAdapter({
    name: "konverterlive",
    commands: ["konverterlive", "konversi", "satuan", "unitlive"],
    sourceFile: "live/konverterlive.js",
  }),
};
