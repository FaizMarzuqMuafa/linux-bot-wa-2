import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:antilink",
  commands: ["addfilter", "delfilter", "listfilter", "unmute", "listmute", "slowmode", "botoff", "boton", "grupsetting", "gcsetting"],
  execute: createXeryuuFeatureAdapter({
    name: "antilink",
    commands: ["addfilter", "delfilter", "listfilter", "unmute", "listmute", "slowmode", "botoff", "boton", "grupsetting", "gcsetting"],
    sourceFile: "group/grupguard.js",
  }),
};
