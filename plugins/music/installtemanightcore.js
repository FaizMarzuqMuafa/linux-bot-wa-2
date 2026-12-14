import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "installtemanightcore":
{
if (!isCreator) return replyV1(mess.owner)
if (global.installtema == undefined) return replyV1("Ip / Password Vps Tidak Ditemukan")

let ipvps = global.installtema.vps
let passwd = global.installtema.pwvps
let pilihan = text

const connSettings = {
 host: ipvps,
 port: '22',
 username: 'root',
 password: passwd
}

const command = \`bash <(curl https://raw.githubusercontent.com/NoPro200/Pterodactyl_Nightcore_Theme/main/install.sh)\`
const ress = new Client();

ress.on('ready', async () => {
await replyV1("Memproses install tema night core pterodactyl\\nTunggu 1-10 menit hingga proses selsai")
ress.exec(command, (err, stream) => {
if (err) throw err
stream.on('close', async (code, signal) => {
await replyV1("Berhasil install tema nightcore pterodactyl ✅")
ress.end()
}).on('data', async (data) => {
console.log(data.toString())
stream.write('1\\n');
stream.write('y\\n');
}).stderr.on('data', (data) => {
console.log('STDERR: ' + data)
});
});
}).on('error', (err) => {
console.log('Connection Error: ' + err);
void replyV1Safe('Katasandi atau IP tidak valid');
}).connect(connSettings);
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:installtemanightcore",
  commands: ["installtemanightcore"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
