import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:warn",
  commands: ["delwarn", "listwarn"],
  execute: createXeryuuFeatureAdapter({
    name: "warn",
    commands: ["delwarn", "listwarn"],
    sourceFile: "group/warn.js",
  }),
};
