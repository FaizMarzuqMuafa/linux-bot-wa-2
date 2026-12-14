import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:panel",
  commands: ["panel", "kontrol", "konsol"],
  execute: createXeryuuFeatureAdapter({
    name: "panel",
    commands: ["panel", "kontrol", "konsol"],
    sourceFile: "owner/panel.js",
  }),
};
