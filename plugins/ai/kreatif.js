import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default withAIImageSupport({
  name: "xeryuu:cerita",
  commands: ["cerita"],
  execute: createXeryuuFeatureAdapter({
    name: "cerita",
    commands: ["cerita"],
    sourceFile: "ai/kreatif.js",
  }),
});
