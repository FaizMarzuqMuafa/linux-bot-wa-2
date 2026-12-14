import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:antidelete",
  commands: ["antiviewonce", "antivo", "antihapus", "antitarik", "guardmsg"],
  execute: createXeryuuFeatureAdapter({
    name: "antidelete",
    commands: ["antiviewonce", "antivo", "antihapus", "antitarik", "guardmsg"],
    sourceFile: "owner/guard.js",
  }),
};
