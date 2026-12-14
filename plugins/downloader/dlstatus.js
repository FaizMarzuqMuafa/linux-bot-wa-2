import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:dlstatus",
  commands: ["dlstatus", "dlupdate", "ytdlpupdate"],
  execute: createXeryuuFeatureAdapter({
    name: "dlstatus",
    commands: ["dlstatus", "dlupdate", "ytdlpupdate"],
    sourceFile: "unduh/dlstatus.js",
  }),
};
