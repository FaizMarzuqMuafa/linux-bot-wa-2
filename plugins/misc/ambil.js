import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "ambil":
{
if (!m.quoted) return replyV1("Reply pesan yang ingin diambil")

let msg = m.quoted.message

await conn.relayMessage(m.chat, msg, {
messageId: conn.generateMessageTag()
})
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:ambil",
  commands: ["ambil"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
