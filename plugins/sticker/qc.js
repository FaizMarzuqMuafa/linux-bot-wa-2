import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:qc",
  commands: ["qc", "quotechat", "fakechat", "stikerchat"],
  execute: createXeryuuFeatureAdapter({
    name: "qc",
    sourceFile: "sticker/qc.js",
  }),
};
