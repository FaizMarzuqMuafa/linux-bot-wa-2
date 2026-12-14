import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:pianolive",
  commands: ["pianolive", "piano", "keyboardlive"],
  execute: createXeryuuFeatureAdapter({
    name: "pianolive",
    commands: ["pianolive", "piano", "keyboardlive"],
    sourceFile: "live/pianolive.js",
  }),
};
