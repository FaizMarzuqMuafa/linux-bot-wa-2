import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default withAIImageSupport({
  name: "xeryuu:cai",
  commands: ["cai", "characterai", "csearch", "cimport", "cchat", "creset"],
  execute: createXeryuuFeatureAdapter({
    name: "cai",
    commands: ["cai", "characterai", "csearch", "cimport", "cchat", "creset"],
    sourceFile: "ai/characterai.js",
  }),
});
