import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "installtemaenigma":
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

const command = \`bash <(curl -s https://raw.githubusercontent.com/SkyzoOffc/Pterodactyl-Theme-Autoinstaller/main/install.sh)\`
const ress = new Client();

ress.on('ready', () => {
void replyV1Safe("Memproses install tema enigma pterodactyl\\nTunggu 1-10 menit hingga proses selsai")
ress.exec(command, (err, stream) => {
if (err) throw err
stream.on('close', async (code, signal) => {
await replyV1("Berhasil install tema enigma pterodactyl ✅")
ress.end()
}).on('data', async (data) => {
console.log(data.toString())
stream.write(\`skyzodev\\n\`); // Key Token : skyzodev
stream.write('1\\n');
stream.write('3\\n');
stream.write('https://wa.me/6283116282076\\n');
stream.write('https://whatsapp.com/channel/0029VaYoztA47XeAhs447\\n');
stream.write('https://chat.whatsapp.com/IP1KjO4OyM97ay2iEsSAFy\\n');
stream.write('yes\\n');
stream.write('x\\n');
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
  name: "command:installtemaenigma",
  commands: ["installtemaenigma"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
