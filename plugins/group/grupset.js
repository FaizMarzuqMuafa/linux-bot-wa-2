import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:ephemeral",
  commands: ["ephemeral", "disappearing", "setppgrup", "delppgc", "hapusppgc"],
  execute: createXeryuuFeatureAdapter({
    name: "ephemeral",
    commands: ["ephemeral", "disappearing", "setppgrup", "delppgc", "hapusppgc"],
    sourceFile: "group/grupset.js",
  }),
};
