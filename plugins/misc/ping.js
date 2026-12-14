import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:ping",
  commands: ["speed", "pulse"],
  execute: createXeryuuFeatureAdapter({
    name: "ping",
    commands: ["speed", "pulse"],
    sourceFile: "main/ping.js",
  }),
};
