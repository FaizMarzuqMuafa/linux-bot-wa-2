import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default withAIImageSupport({
  name: "xeryuu:parafrase",
  commands: ["parafrase"],
  execute: createXeryuuFeatureAdapter({
    name: "parafrase",
    commands: ["parafrase"],
    sourceFile: "ai/teksai.js",
  }),
});
