import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "getlinkgc":
{
if (mess.owner) {
if (!isCreator && !isAdmins) return replyV1(mess.owner)

try {
let link = await conn.groupInviteCode(m.chat)
await replyV1(\`Link Grup :

https://chat.whatsapp.com/\${link}\`)
} catch {
await replyV1("Bot harus menjadi admin untuk mengambil link grup")
}

} else {
if (!isCreator) return replyV1(mess.owner)

try {
let link = await conn.groupInviteCode(m.chat)
await replyV1(\`Link Grup :

https://chat.whatsapp.com/\${link}\`)
} catch {
await replyV1("Bot harus menjadi admin untuk mengambil link grup")
}

}
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:getlinkgc",
  commands: ["getlinkgc"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
