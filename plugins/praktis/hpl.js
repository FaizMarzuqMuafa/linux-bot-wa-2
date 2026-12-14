import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:hpl",
  commands: ["hpl", "hariperkiraanlahir", "usiakehamilan"],
  execute: createXeryuuFeatureAdapter({
    name: "hpl",
    commands: ["hpl", "hariperkiraanlahir", "usiakehamilan"],
    sourceFile: "praktis/hpl.js",
  }),
};
