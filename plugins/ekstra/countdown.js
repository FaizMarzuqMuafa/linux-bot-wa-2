import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:countdown",
  commands: ["countdown", "hitungmundur", "acara", "event"],
  execute: createXeryuuFeatureAdapter({
    name: "countdown",
    commands: ["countdown", "hitungmundur", "acara", "event"],
    sourceFile: "ekstra/countdown.js",
  }),
};
