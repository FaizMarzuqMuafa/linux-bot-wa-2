import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:idch",
  commands: ["idsaluran", "idchannel", "cekidsaluran", "infoch", "infosaluran", "infochannel", "idch"],
  execute: createXeryuuFeatureAdapter({
    name: "idch",
    commands: ["idsaluran", "idchannel", "cekidsaluran", "infoch", "infosaluran", "infochannel", "idch"],
    sourceFile: "saluran/idch.js",
  }),
};
