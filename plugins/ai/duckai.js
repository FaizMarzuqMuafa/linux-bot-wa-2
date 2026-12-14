import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default withAIImageSupport({
  name: "xeryuu:duckai",
  commands: ["duckai", "duck", "duckchat", "ddgai"],
  execute: createXeryuuFeatureAdapter({
    name: "duckai",
    commands: ["duckai", "duck", "duckchat", "ddgai"],
    sourceFile: "ai/duckai.js",
  }),
});
