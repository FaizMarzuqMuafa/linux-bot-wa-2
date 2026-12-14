import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:harini",
  commands: ["harini", "hariini", "today", "briefing", "ringkasan", "ingatkan", "remind", "reminder", "pengingat", "listpengingat", "hapuspengingat", "hapusingat", "setkota", "setlahir"],
  execute: createXeryuuFeatureAdapter({
    name: "harini",
    commands: ["harini", "hariini", "today", "briefing", "ringkasan", "ingatkan", "remind", "reminder", "pengingat", "listpengingat", "hapuspengingat", "hapusingat", "setkota", "setlahir"],
    sourceFile: "dunia/alma.js",
  }),
};
