import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:backup",
  commands: ["backup", "vault", "cadangan", "bak"],
  execute: createXeryuuFeatureAdapter({
    name: "backup",
    commands: ["backup", "vault", "cadangan", "bak"],
    sourceFile: "owner/backup.js",
  }),
};
