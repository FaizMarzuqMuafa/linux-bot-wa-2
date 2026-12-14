import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:statdata",
  commands: ["statdata", "deskriptif", "statistikdata", "statistika"],
  execute: createXeryuuFeatureAdapter({
    name: "statdata",
    commands: ["statdata", "deskriptif", "statistikdata", "statistika"],
    sourceFile: "praktis/statdata.js",
  }),
};
