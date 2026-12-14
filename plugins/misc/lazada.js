import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "lazada":
await LazadaSearch(m, { conn, text, prefix, command });
break
}`;

export default createLegacyCommandPlugin({
  name: "command:lazada",
  commands: ["lazada"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
