import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "unlimited1":
{
if (!isCreator && !isAdmins) return replyV1(mess.owner)
if (!args[0]) return replyV1('Contoh: .5gb1 username')
let username = args[0].toLowerCase()
var ram
var disknya
var cpu

if (command == "5gb1") {
    ram = "5000";
    disknya = "3000";
    cpu = "120";
} else if (command == "6gb1") {
    ram = "6000";
    disknya = "3000";
    cpu = "140";
} else if (command == "7gb1") {
    ram = "7000";
    disknya = "4000";
    cpu = "160";
} else if (command == "8gb1") {
    ram = "8000";
    disknya = "4000";
    cpu = "180";
} else if (command == "9gb1") {
    ram = "9000";
    disknya = "5000";
    cpu = "200";
} else if (command == "10gb1") {
    ram = "10000";
    disknya = "5000";
    cpu = "220";
} else {
    ram = "0";
    disknya = "0";
    cpu = "0";
}

let email = username + "@gmail.com";
let name = capital(username) + " Server";
let password = username + crypto.randomBytes(2).toString('hex');
let f = await fetch(domain + "/api/application/users", {
"method": "POST",
"headers": {
"Accept": "application/json",
"Content-Type": "application/json",
"Authorization": "Bearer " + apikey
},
"body": JSON.stringify({
"email": email,
"username": username.toLowerCase(),
"first_name": name,
"last_name": "Server",
"language": "en",
"password": password.toString()
})
})
let data = await f.json();
if (data.errors) return replyV1(JSON.stringify(data.errors[0], null, 2))
let user = data.attributes
let desc = tanggal(Date.now())
let usr_id = user.id
let f1 = await fetch(domain + \`/api/application/nests/\${nestid}/eggs/\` + egg, {
"method": "GET",
"headers": {
"Accept": "application/json",
"Content-Type": "application/json",
"Authorization": "Bearer " + apikey
}
})
let data2 = await f1.json();
let startup_cmd = data2.attributes.startup
let f2 = await fetch(domain + "/api/application/servers", {
"method": "POST",
"headers": {
"Accept": "application/json",
"Content-Type": "application/json",
"Authorization": "Bearer " + apikey,
},
"body": JSON.stringify({
"name": name,
"description": desc,
"user": usr_id,
"egg": parseInt(egg),
"docker_image": "ghcr.io/parkervcp/yolks:nodejs_18",
"startup": startup_cmd,
"environment": {
"INST": "npm",
"USER_UPLOAD": "0",
"AUTO_UPDATE": "0",
"CMD_RUN": "npm start"
},
"limits": {
"memory": ram,
"swap": 0,
"disk": disknya,
"io": 500,
"cpu": cpu
},
"feature_limits": {
"databases": 5,
"backups": 5,
"allocations": 5
},
deploy: {
locations: [parseInt(loc)],
dedicated_ip: false,
port_range: [],
},
})
})
let result = await f2.json()
if (result.errors) return replyV1(JSON.stringify(result.errors[0], null, 2))
let server = result.attributes
var orang
if (m.isGroup) {
orang = m.sender
await replyV1("*Berhasil membuat panel ✅*\\nData akun sudah dikirim ke privat chat")
} else {
orang = m.chat
}
var teks = \`
         *📦AKUN PANEL ANDA📦*

📌 *Detail Akun:*
━━━━━━━━━━━━━
🆔 *ID Server:* \${user.id}
📛 *Nama Server:* \${name}
👤 *Username:* \${user.username}
🔑 *Password:* \${password}
🌐 *Login URL:* \${global.domain}

   *👑 SPEK PANEL*
*💾 Ram : \${ram == "0" ? "Unlimited" : ram.split("").length > 4 ? ram.split("").slice(0,2).join("") + "GB" : ram.charAt(0) + "GB"}*
*💾 Disk : \${disknya == "0" ? "Unlimited" : disknya.split("").length > 4 ? disknya.split("").slice(0,2).join("") + "GB" : disknya.charAt(0) + "GB"}*
*💾 CPU : \${cpu == "0" ? "Unlimited" : cpu+"%"}*

⚠️ *Peraturan Penting:*
1️⃣ *Dilarang* menggunakan script *DDoS*.
2️⃣ *Dilarang* membagikan link login atau domain.
3️⃣ *Garansi hanya berlaku 10 hari* (dengan bukti transfer).
━━━━━━━━━━━━━━

💾 Simpan data akun Anda dengan baik dan bijak!
> XnalzNotDev\`
await fs.writeFileSync(projectPath('akunpanel.txt'), teks)
await conn.sendMessage(orang, {document: fs.readFileSync(projectPath('akunpanel.txt')), fileName: "akunpanel.txt", mimetype: "text/plain", caption: teks}, {quoted: qloc})
await fs.unlinkSync(projectPath('akunpanel.txt'))
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:unlimited1",
  commands: ["unlimited1"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
