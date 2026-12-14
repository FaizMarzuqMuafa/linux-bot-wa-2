import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "add":
{
   if (mess.group) {
    if (!m.isGroup) return replyV1(mess.group)
   }

  if (mess.botAdmin) {
    if (!isBotAdmins) return replyV1(mess.botAdmin)
   }
if (text) {
const input = text ? text.replace(/[^0-9]/g, "") + "@s.whatsapp.net" : false
var onWa = await conn.onWhatsApp(input.split("@")[0])
if (onWa.length < 1) return replyV1("Nomor tidak terdaftar di whatsapp")
const res = await conn.groupParticipantsUpdate(m.chat, [input], 'add')
if (Object.keys(res).length == 0) {
return replyV1(\`Berhasil Menambahkan \${input.split("@")[0]} Kedalam Grup Ini\`)
} else {
return replyV1(JSON.stringify(res, null, 2))
}} else {
return replyV1(example("62838###"))
}
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:add",
  commands: ["add"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
