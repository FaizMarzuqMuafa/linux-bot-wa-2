import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:bratvermeilvid",
  commands: ["bratvermeilvid"],
  execute: createXeryuuFeatureAdapter({
    name: "bratvermeilvid",
    commands: ["bratvermeilvid"],
    sourceFile: "sticker/bratvermeilvid.js",
  }),
};
