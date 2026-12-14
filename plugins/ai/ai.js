import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default withAIImageSupport({
  name: "xeryuu:ai",
  commands: ["ai", "ask", "pix", "aiclear", "resetai", "translate", "tr", "terjemah", "ringkas", "summarize", "rangkum", "aistatus", "guildmaster"],
  execute: createXeryuuFeatureAdapter({
    name: "ai",
    commands: ["ai", "ask", "pix", "aiclear", "resetai", "translate", "tr", "terjemah", "ringkas", "summarize", "rangkum", "aistatus", "guildmaster"],
    sourceFile: "ai/ai.js",
  }),
});
