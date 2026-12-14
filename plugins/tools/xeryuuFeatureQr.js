import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:qr",
  commands: ["buatqr", "kodeqr"],
  execute: createXeryuuFeatureAdapter({
    name: "qr",
    commands: ["buatqr", "kodeqr"],
    sourceFile: "tools/qr.js",
  }),
};
