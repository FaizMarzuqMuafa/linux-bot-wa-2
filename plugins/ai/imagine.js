import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default withAIImageSupport({
  name: "xeryuu:imagine",
  commands: ["imagine", "gambarai", "aiimage", "buatgambar", "txt2img", "bayangkan"],
  execute: createXeryuuFeatureAdapter({
    name: "imagine",
    commands: ["imagine", "gambarai", "aiimage", "buatgambar", "txt2img", "bayangkan"],
    sourceFile: "ai/imagine.js",
  }),
});
