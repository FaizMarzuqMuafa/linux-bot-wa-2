import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:tourl",
  commands: ["jadiurl", "mediaurl"],
  execute: createXeryuuFeatureAdapter({
    name: "tourl",
    commands: ["jadiurl", "mediaurl"],
    sourceFile: "tools/tourl.js",
  }),
};
