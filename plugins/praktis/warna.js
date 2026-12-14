import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:warna",
  commands: ["warna", "color", "colorpicker", "palet", "palette"],
  execute: createXeryuuFeatureAdapter({
    name: "warna",
    commands: ["warna", "color", "colorpicker", "palet", "palette"],
    sourceFile: "praktis/warna.js",
  }),
};
