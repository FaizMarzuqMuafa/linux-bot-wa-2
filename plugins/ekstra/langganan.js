import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:langganan",
  commands: ["langganan", "subscription", "subs", "langgananku"],
  execute: createXeryuuFeatureAdapter({
    name: "langganan",
    commands: ["langganan", "subscription", "subs", "langgananku"],
    sourceFile: "ekstra/langganan.js",
  }),
};
