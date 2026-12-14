import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:spotifydl",
  commands: ["spotifymp3", "spotidl"],
  execute: createXeryuuFeatureAdapter({
    name: "spotifydl",
    commands: ["spotifymp3", "spotidl"],
    sourceFile: "unduh/spotifydl.js",
  }),
};
