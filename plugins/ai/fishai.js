import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default withAIImageSupport({
  name: "xeryuu:fishai",
  commands: ["fishai"],
  execute: createXeryuuFeatureAdapter({
    name: "fishai",
    commands: ["fishai"],
    sourceFile: "ai/fishai.js",
  }),
});
