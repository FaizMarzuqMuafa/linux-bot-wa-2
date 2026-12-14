import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "member":
{
if (!m.isGroup) return replyV1("Khusus grup")

let metadata = await conn.groupMetadata(m.chat)
let participants = metadata.participants

let total = participants.length

await replyV1(\`Total Member Grup : \${total}\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:member",
  commands: ["member"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
