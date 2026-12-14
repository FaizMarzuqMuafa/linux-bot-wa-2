import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:nada",
  commands: ["nada", "melodi", "mainkan", "morsesuara", "bipmorse"],
  execute: createXeryuuFeatureAdapter({
    name: "nada",
    commands: ["nada", "melodi", "mainkan", "morsesuara", "bipmorse"],
    sourceFile: "ajaib/nada.js",
  }),
};
