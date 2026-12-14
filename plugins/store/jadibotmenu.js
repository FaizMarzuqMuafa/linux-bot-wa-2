import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "jadibotmenu":
{
    return sendStoreProductSelectionMenu('jadibot', args[0])
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:jadibotmenu",
  commands: ["jadibotmenu"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
