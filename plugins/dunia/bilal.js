import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:salat",
  commands: ["salat", "sholat", "shalat", "jadwalsalat", "jadwalsholat", "waktusalat", "kiblat", "qibla"],
  execute: createXeryuuFeatureAdapter({
    name: "salat",
    commands: ["salat", "sholat", "shalat", "jadwalsalat", "jadwalsholat", "waktusalat", "kiblat", "qibla"],
    sourceFile: "dunia/bilal.js",
  }),
};
