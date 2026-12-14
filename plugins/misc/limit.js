import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:limit",
  commands: ["limit", "sisalimit", "resetlimit", "listlimit"],
  execute: createXeryuuFeatureAdapter({
    name: "limit",
    commands: ["limit", "sisalimit", "resetlimit", "listlimit"],
    sourceFile: "main/limit.js",
  }),
};
