import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default withAIImageSupport({
  name: "xeryuu:stt",
  commands: ["stt", "transkrip", "transcribe", "vn2teks", "suaraketeks"],
  execute: createXeryuuFeatureAdapter({
    name: "stt",
    commands: ["stt", "transkrip", "transcribe", "vn2teks", "suaraketeks"],
    sourceFile: "ai/transkrip.js",
  }),
});
