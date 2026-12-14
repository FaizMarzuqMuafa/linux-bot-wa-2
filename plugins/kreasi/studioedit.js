import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:studioedit",
  commands: ["studioedit"],
  execute: createXeryuuFeatureAdapter({
    name: "studioedit",
    commands: ["studioedit"],
    sourceFile: "kreasi/studioedit.js",
  }),
};
