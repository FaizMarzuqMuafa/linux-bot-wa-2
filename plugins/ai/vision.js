import { withAIImageSupport } from '../../library/aiPluginWrapper.js';
import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default withAIImageSupport({
  name: "xeryuu:ocr",
  commands: ["ocr", "vision", "lihat", "bacagambar", "jelaskangambar", "scan"],
  execute: createXeryuuFeatureAdapter({
    name: "ocr",
    commands: ["ocr", "vision", "lihat", "bacagambar", "jelaskangambar", "scan"],
    sourceFile: "ai/vision.js",
  }),
});
