import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default withAIImageSupport({
  name: "xeryuu:kimi",
  commands: ["kimi", "koding", "kode", "code", "coding", "ngoding", "kimiclear", "kimireset"],
  execute: createXeryuuFeatureAdapter({
    name: "kimi",
    commands: ["kimi", "koding", "kode", "code", "coding", "ngoding", "kimiclear", "kimireset"],
    sourceFile: "ai/kimi.js",
  }),
});
