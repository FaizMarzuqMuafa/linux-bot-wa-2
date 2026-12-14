import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:hijri",
  commands: ["hijri", "hijriah", "tanggalhijriyah", "masehikehijriah"],
  execute: createXeryuuFeatureAdapter({
    name: "hijri",
    commands: ["hijri", "hijriah", "tanggalhijriyah", "masehikehijriah"],
    sourceFile: "praktis/hijri.js",
  }),
};
