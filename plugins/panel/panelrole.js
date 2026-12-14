import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:panelrole",
  commands: ["panelrole", "listseller", "premlist"],
  execute: createXeryuuFeatureAdapter({
    name: "panelrole",
    commands: ["panelrole", "listseller", "premlist"],
    sourceFile: "panel/panelrole.js",
  }),
};
