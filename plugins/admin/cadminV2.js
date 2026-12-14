import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "cadmin-v2":
{
if (!isCreator) return replyV1(mess.owner)
if (!text) return replyV1(example("username"))
let username = text.toLowerCase()
let email = username+"@gmail.com"
let name = capital(args[0])
let password = username+crypto.randomBytes(2).toString('hex')
let f = await fetch(domainV2 + "/api/application/users", {
"method": "POST",
"headers": {
"Accept": "application/json",
"Content-Type": "application/json",
"Authorization": "Bearer " + apikeyV2
},
"body": JSON.stringify({
"email": email,
"username": username.toLowerCase(),
"first_name": name,
"last_name": "Admin",
"root_admin": true,
"language": "en",
"password": password.toString()
})
})
let data = await f.json();
if (data.errors) return replyV1(JSON.stringify(data.errors[0], null, 2))
let user = data.attributes
var orang
if (m.isGroup) {
orang = m.sender
await replyV1("*Berhasil membuat admin panel ✅*\\nData akun sudah di kirim ke private chat")
} else {
orang = m.chat
}
var teks = \`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
*DATA AKUN PANEL ADMIN ANDA 🚚*
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

───────────────────────────────
*📡 ID USER (\${user.id})*
*👤 USERNAME :* \${user.username}
*🔐 PASSWORD :* \${password.toString()}
*🌐 LINK :* \${global.domainV2}
───────────────────────────────

───────────────────────────────
*RULES & ADP*
• Jangan Open Admin Panel Lagi
• Jangan Open Reseller
> Jika di Langgar akan di und

*Syarat & Ketentuan :*
* Expired akun 1 bulan
* Simpan data ini sebaik mungkin
* Jangan asal hapus server!
* Ketahuan maling sc, auto delete akun no reff!
───────────────────────────────
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
\`
await fs.writeFileSync(projectPath('akunpanel.txt'), teks)
await conn.sendMessage(orang, {document: fs.readFileSync(projectPath('akunpanel.txt')), fileName: "akunpanel.txt", mimetype: "text/plain", caption: teks}, {quoted: m})
await fs.unlinkSync(projectPath('akunpanel.txt'))
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:cadmin-v2",
  commands: ["cadmin-v2"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
