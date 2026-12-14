import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:kurs",
  commands: ["kurs", "currency", "konversiuang", "tukaruang", "matauang"],
  execute: createXeryuuFeatureAdapter({
    name: "kurs",
    commands: ["kurs", "currency", "konversiuang", "tukaruang", "matauang"],
    sourceFile: "dunia/duit.js",
  }),
};
