import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:rpglive",
  commands: ["rpglive", "isekailive", "xeryuurpg", "animerpg", "xeryuulive"],
  execute: createXeryuuFeatureAdapter({
    name: "rpglive",
    commands: ["rpglive", "isekailive", "xeryuurpg", "animerpg", "xeryuulive"],
    sourceFile: "live/rpglive.js",
  }),
};
