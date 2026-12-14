import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "listadmin":
{
if (!isCreator && !isAdmins) return replyV1(mess.owner)
let cek = await fetch(domain + "/api/application/users?page=1", {
"method": "GET",
"headers": {
"Accept": "application/json",
"Content-Type": "application/json",
"Authorization": "Bearer " + apikey
}
})
let res2 = await cek.json();
let users = res2.data;
if (users.length < 1 ) return replyV1("Tidak ada admin panel")
var teks = " *乂 List admin panel pterodactyl*\\n"
await users.forEach((i) => {
if (i.attributes.root_admin !== true) return
teks += \`\\n* ID : *\${i.attributes.id}*
* Nama : *\${i.attributes.first_name}*
* Created : \${i.attributes.created_at.split("T")[0]}\\n\`
})
await conn.sendMessage(m.chat, {
  buttons: [
{ buttonId: \`.deladmin\`, buttonText: { displayText: 'Hapus Admin Panel' }, type: 1 }
  ],
  footer: \`© 2025 \${botname}\`,
  headerType: 1,
  viewOnce: true,
  text: teks,
  contextInfo: {
   isForwarded: true,
   mentionedJid: [m.sender, global.owner+"@s.whatsapp.net"],
  },
}, {quoted: m})
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:listadmin",
  commands: ["listadmin"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
