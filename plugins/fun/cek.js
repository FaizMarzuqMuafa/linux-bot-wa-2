import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:cek",
  commands: ["cek"],
  execute: createXeryuuFeatureAdapter({
    name: "cek",
    commands: ["cek"],
    sourceFile: "fun/cek.js",
  }),
};
