import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:destroylive",
  commands: ["destroylive", "destroy", "destroyweb", "hancurkanweb", "destroyanywebsite"],
  execute: createXeryuuFeatureAdapter({
    name: "destroylive",
    commands: ["destroylive", "destroy", "destroyweb", "hancurkanweb", "destroyanywebsite"],
    sourceFile: "live/destroylive.js",
  }),
};
