import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:party",
  commands: ["party", "partycreate", "pcreate", "buatparty", "partyinvite", "pinvite", "partyjoin", "pjoin", "partyleave", "pleave", "partykick", "pkick", "partydisband", "pdisband", "partyinfo", "pinfo", "partyopen", "popen", "partyname", "prename", "partytop", "toppary", "pdungeon", "partydungeon", "pdg"],
  execute: createXeryuuFeatureAdapter({
    name: "party",
    commands: ["party", "partycreate", "pcreate", "buatparty", "partyinvite", "pinvite", "partyjoin", "pjoin", "partyleave", "pleave", "partykick", "pkick", "partydisband", "pdisband", "partyinfo", "pinfo", "partyopen", "popen", "partyname", "prename", "partytop", "toppary", "pdungeon", "partydungeon", "pdg"],
    sourceFile: "rpg/rpgparty.js",
  }),
};
