import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:wiki",
  commands: ["kamus", "wikipedia", "dict", "arti"],
  execute: createXeryuuFeatureAdapter({
    name: "wiki",
    commands: ["kamus", "wikipedia", "dict", "arti"],
    sourceFile: "tools/wiki.js",
  }),
};
