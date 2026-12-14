import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "laz":
await LazadaSearch(m, { conn, text, prefix, command });
break
}`;

export default createLegacyCommandPlugin({
  name: "command:laz",
  commands: ["laz"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
