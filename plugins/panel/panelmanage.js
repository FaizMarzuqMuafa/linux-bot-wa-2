import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:panelmanage",
  commands: ["panelmanage", "listusr", "listsrv", "listadm", "delusr", "delsrv", "suspend", "unsuspend", "addsrv"],
  execute: createXeryuuFeatureAdapter({
    name: "panelmanage",
    commands: ["panelmanage", "listusr", "listsrv", "listadm", "delusr", "delsrv", "suspend", "unsuspend", "addsrv"],
    sourceFile: "panel/panelmanage.js",
  }),
};
