import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "beban":
{
if (!m.isGroup) return replyV1("Khusus grup")
let metadata = await conn.groupMetadata(m.chat)
let participants = metadata.participants

let member = participants[Math.floor(Math.random() * participants.length)].id

await conn.sendMessage(m.chat,{
text:\`📢 Beban Grup Hari Ini

@\${member.split("@")[0]} 😭
yah kasian jadi beban grub\`,
mentions:[member]
},{quoted: m})
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:beban",
  commands: ["beban"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
