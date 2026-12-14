import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "tagall":
{
   if (mess.group) {
    if (!m.isGroup) return replyV1(mess.group)
   }

  if (mess.botAdmin) {
    if (!isBotAdmins) return replyV1(mess.botAdmin)
   }

  if (!isCreator && !isAdmins) return replyV1(mess.admin)
if (!text) return replyV1(example("pesannya"))
let teks = text+"\\n\\n"
let member = await m.metadata.participants.map(v => v.id).filter(e => e !== botNumber && e !== m.sender)
await member.forEach((e) => {
teks += \`@\${e.split("@")[0]}\\n\`
})
await conn.sendMessage(m.chat, {text: teks, mentions: [...member]}, {quoted: m})
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:tagall",
  commands: ["tagall"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
