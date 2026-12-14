import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:report",
  commands: ["report", "ownerreport"],
  execute: createXeryuuFeatureAdapter({
    name: "report",
    commands: ["report", "ownerreport"],
    sourceFile: "owner/report.js",
  }),
};
