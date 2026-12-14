import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:suara",
  commands: ["suara", "ubahsuara", "efeksuara", "voicefx"],
  execute: createXeryuuFeatureAdapter({
    name: "suara",
    commands: ["suara", "ubahsuara", "efeksuara", "voicefx"],
    sourceFile: "ajaib/suara.js",
  }),
};
