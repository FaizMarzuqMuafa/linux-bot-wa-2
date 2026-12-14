import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:vercel",
  commands: ["vercel", "hosting", "hostweb", "webhost", "html2web"],
  execute: createXeryuuFeatureAdapter({
    name: "vercel",
    commands: ["vercel", "hosting", "hostweb", "webhost", "html2web"],
    sourceFile: "tools/vercel.js",
  }),
};
