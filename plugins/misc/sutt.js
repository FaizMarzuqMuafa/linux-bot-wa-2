import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "sutt":
{
await conn.sendContact(m.chat, [global.owner], seto)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:sutt",
  commands: ["sutt"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
