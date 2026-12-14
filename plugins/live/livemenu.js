import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:livemenu",
  commands: ["livemenu", "menulive", "cardmenu", "htmlmenu"],
  execute: createXeryuuFeatureAdapter({
    name: "livemenu",
    commands: ["livemenu", "menulive", "cardmenu", "htmlmenu"],
    sourceFile: "live/livemenu.js",
  }),
};
