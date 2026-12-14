import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:mineslive",
  commands: ["mineslive", "ranjau"],
  execute: createXeryuuFeatureAdapter({
    name: "mineslive",
    commands: ["mineslive", "ranjau"],
    sourceFile: "live/mineslive.js",
  }),
};
