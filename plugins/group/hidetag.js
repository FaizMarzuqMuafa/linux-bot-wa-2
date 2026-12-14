import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "hidetag":
{
   if (mess.group) {
    if (!m.isGroup) return replyV1(mess.group)
   }
    if (!isCreator) return replyV1(mess.owner)
  if (mess.botAdmin) {
    if (!isBotAdmins) return replyV1(mess.botAdmin)
   }
if (!text) return replyV1(example("teksnya mana😹"))
let member = m.metadata.participants.map(v => v.id)
await conn.sendMessage(m.chat, {text: text, mentions: [...member]}, {quoted: m})
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:hidetag",
  commands: ["hidetag"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
