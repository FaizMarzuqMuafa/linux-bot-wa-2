import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:diag",
  commands: ["diag", "diagnostics", "runtimecheck", "eventmatrix", "protocol", "pluginhealth"],
  execute: createXeryuuFeatureAdapter({
    name: "diag",
    commands: ["diag", "diagnostics", "runtimecheck", "eventmatrix", "protocol", "pluginhealth"],
    sourceFile: "system/diagnostics.js",
  }),
};
