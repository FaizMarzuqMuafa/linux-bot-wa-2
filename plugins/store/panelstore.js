import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "panelstore":
{
    return sendStoreProductSelectionMenu('panel', args[0])
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:panelstore",
  commands: ["panelstore"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
