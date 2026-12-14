import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default withAIImageSupport({
  name: "xeryuu:aistatus",
  commands: ["cekai", "aitest"],
  execute: createXeryuuFeatureAdapter({
    name: "aistatus",
    commands: ["cekai", "aitest"],
    sourceFile: "ai/aistatus.js",
  }),
});
