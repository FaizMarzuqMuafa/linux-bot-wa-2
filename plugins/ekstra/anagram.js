import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:anagram",
  commands: ["anagram", "anahint", "anamenyerah", "acakkata"],
  execute: createXeryuuFeatureAdapter({
    name: "anagram",
    commands: ["anagram", "anahint", "anamenyerah", "acakkata"],
    sourceFile: "ekstra/anagram.js",
  }),
};
