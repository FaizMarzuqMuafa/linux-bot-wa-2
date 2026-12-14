import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:servis",
  commands: ["servis", "servisku", "kendaraan", "servismotor", "servismobil"],
  execute: createXeryuuFeatureAdapter({
    name: "servis",
    commands: ["servis", "servisku", "kendaraan", "servismotor", "servismobil"],
    sourceFile: "ekstra/servis.js",
  }),
};
