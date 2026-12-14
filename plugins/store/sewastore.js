import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "sewastore":
{
    return sendStoreProductSelectionMenu('rental', args[0])
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:sewastore",
  commands: ["sewastore"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
