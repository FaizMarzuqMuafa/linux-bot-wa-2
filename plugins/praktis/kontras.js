import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:kontras",
  commands: ["kontras", "contrast", "wcag", "cekkontras"],
  execute: createXeryuuFeatureAdapter({
    name: "kontras",
    commands: ["kontras", "contrast", "wcag", "cekkontras"],
    sourceFile: "praktis/kontras.js",
  }),
};
