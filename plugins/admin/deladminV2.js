import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "deladmin-v2":
{
if (!isCreator) return replyV1(mess.owner)
if (!text) {
let cek = await fetch(domainV2 + "/api/application/users?page=1", {
"method": "GET",
"headers": {
"Accept": "application/json",
"Content-Type": "application/json",
"Authorization": "Bearer " + apikeyV2
}
})
let res2 = await cek.json();
let users = res2.data;
if (users.length < 1 ) return replyV1("Tidak ada admin panel")
let list = []
await users.forEach((i) => {
if (i.attributes.root_admin !== true) return
list.push({
title: \`\${i.attributes.first_name} (ID \${i.attributes.id})\`,
id: \`.deladmin \${i.attributes.id}\`
})
})
return conn.sendMessage(m.chat, {
  buttons: [
    {
    buttonId: 'action',
    buttonText: { displayText: 'ini pesan interactiveMeta' },
    type: 4,
    nativeFlowInfo: {
        name: 'single_select',
        paramsJson: JSON.stringify({
          title: 'Pilih Admin Panel',
          sections: [
            {
              title: 'List Admin Panel',
              rows: [...list]
            }
          ]
        })
      }
      }
  ],
  footer: \`© 2025 \${botname}\`,
  headerType: 1,
  viewOnce: true,
  text: "\\nPilih Salah Satu Admin Panel\\n",
  contextInfo: {
   isForwarded: true,
   mentionedJid: [m.sender, global.owner+"@s.whatsapp.net"],
  },
}, {quoted: m})
}
let cek = await fetch(domainV2 + "/api/application/users?page=1", {
"method": "GET",
"headers": {
"Accept": "application/json",
"Content-Type": "application/json",
"Authorization": "Bearer " + apikeyV2
}
})
let res2 = await cek.json();
let users = res2.data;
let getid = null
let idadmin = null
await users.forEach(async (e) => {
if (e.attributes.id == args[0] && e.attributes.root_admin == true) {
getid = e.attributes.username
idadmin = e.attributes.id
let delusr = await fetch(domainV2 + \`/api/application/users/\${idadmin}\`, {
"method": "DELETE",
"headers": {
"Accept": "application/json",
"Content-Type": "application/json",
"Authorization": "Bearer " + apikeyV2
}
})
let res = delusr.ok ? {
errors: null
} : await delusr.json()
}
})
if (idadmin == null) return replyV1("Akun admin panel tidak ditemukan!")
await replyV1(\`Berhasil menghapus akun admin panel *\${capital(getid)}*\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:deladmin-v2",
  commands: ["deladmin-v2"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
