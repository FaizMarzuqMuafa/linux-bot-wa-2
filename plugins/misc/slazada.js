import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "slazada":
await LazadaSearch(m, { conn, text, prefix, command });
break
}`;

export default createLegacyCommandPlugin({
  name: "command:slazada",
  commands: ["slazada"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
