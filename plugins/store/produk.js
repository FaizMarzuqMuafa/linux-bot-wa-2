import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "produk":
{
    return sendStoreProductSelectionMenu('all', args[0])
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:produk",
  commands: ["produk"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
