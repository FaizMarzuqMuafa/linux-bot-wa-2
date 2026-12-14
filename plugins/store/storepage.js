import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "storepage":
{
    const kind = String(args[0] || 'all').toLowerCase()
    const page = Math.max(1, Math.floor(Number(args[1]) || 1))
    return sendStoreProductSelectionMenu(kind, page)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:storepage",
  commands: ["storepage"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
