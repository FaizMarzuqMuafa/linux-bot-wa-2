import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:group",
  commands: ["group", "grup", "gc", "buka", "setnamegc", "setdescgc", "linkgroup", "linkgrup", "resetlink", "del", "hapus", "keluar", "locked", "unlocked"],
  execute: createXeryuuFeatureAdapter({
    name: "group",
    commands: ["group", "grup", "gc", "buka", "setnamegc", "setdescgc", "linkgroup", "linkgrup", "resetlink", "del", "hapus", "keluar", "locked", "unlocked"],
    sourceFile: "group/manage.js",
  }),
};
