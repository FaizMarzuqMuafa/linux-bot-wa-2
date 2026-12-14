import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:owneraccess",
  commands: ["owneraccess", "ownerdashboard", "ownerhome"],
  execute: createXeryuuFeatureAdapter({
    name: "owneraccess",
    commands: ["owneraccess", "ownerdashboard", "ownerhome"],
    sourceFile: "owner/access.js",
  }),
};
