import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:clancreate",
  commands: ["clancreate", "buatclan", "clanjoin", "joinclan", "clanleave", "keluarclan", "claninfo", "clan", "clanlist", "listclan", "clandonate", "donasiclan", "clanupgrade", "clanwar", "clankick", "topclan", "clanbio"],
  execute: createXeryuuFeatureAdapter({
    name: "clancreate",
    commands: ["clancreate", "buatclan", "clanjoin", "joinclan", "clanleave", "keluarclan", "claninfo", "clan", "clanlist", "listclan", "clandonate", "donasiclan", "clanupgrade", "clanwar", "clankick", "topclan", "clanbio"],
    sourceFile: "rpg/rpgclan.js",
  }),
};
