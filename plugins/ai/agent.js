import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default withAIImageSupport({
  name: "xeryuu:agent",
  commands: ["agen", "omp"],
  execute: createXeryuuFeatureAdapter({
    name: "agent",
    commands: ["agen", "omp"],
    sourceFile: "ai/agent.js",
  }),
});
