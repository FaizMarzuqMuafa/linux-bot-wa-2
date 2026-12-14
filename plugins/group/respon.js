import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:addrespon",
  commands: ["addrespon", "delrespon", "listrespon", "autorespon"],
  execute: createXeryuuFeatureAdapter({
    name: "addrespon",
    commands: ["addrespon", "delrespon", "listrespon", "autorespon"],
    sourceFile: "group/respon.js",
  }),
};
