import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default withAIImageSupport({
  name: "xeryuu:dion",
  commands: ["dion"],
  execute: createXeryuuFeatureAdapter({
    name: "dion",
    commands: ["dion"],
    sourceFile: "ai/dion.js",
  }),
});
