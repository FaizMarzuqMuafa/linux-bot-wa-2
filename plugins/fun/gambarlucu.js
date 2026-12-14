import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:gambarlucu",
  commands: ["gambarlucu"],
  execute: createXeryuuFeatureAdapter({
    name: "gambarlucu",
    commands: ["gambarlucu"],
    sourceFile: "fun/gambarlucu.js",
  }),
};
