import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:rednotedl",
  commands: ["rednotedl", "xhsdl", "xiaohongshu"],
  execute: createXeryuuFeatureAdapter({
    name: "rednotedl",
    commands: ["rednotedl", "xhsdl", "xiaohongshu"],
    sourceFile: "unduh/rednotedl.js",
  }),
};
