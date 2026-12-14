import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:bandingharga",
  commands: ["bandingharga", "hargasatuan", "unitprice", "hemat"],
  execute: createXeryuuFeatureAdapter({
    name: "bandingharga",
    commands: ["bandingharga", "hargasatuan", "unitprice", "hemat"],
    sourceFile: "praktis/bandingharga.js",
  }),
};
