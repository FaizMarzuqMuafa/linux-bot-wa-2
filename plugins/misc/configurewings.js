import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "configurewings":
{
let t = text.split('|')
if (t.length < 3) return replyV1(example("ipvps|pwvps|token_node"))

let ipvps = t[0]
let passwd = t[1]
let token = t[2]

const connSettings = {
 host: ipvps,
 port: '22',
 username: 'root',
 password: passwd
}

const command = \`\${token} && systemctl start wings\`
const ress = new Client();

ress.on('ready', () => {
ress.exec(command, (err, stream) => {
if (err) throw err
stream.on('close', async (code, signal) => {
await replyV1("Berhasil menjalankan wings ✅\\n Status wings : aktif")
ress.end()
}).on('data', async (data) => {
await console.log(data.toString())
}).stderr.on('data', (data) => {
stream.write("y\\n")
stream.write("systemctl start wings\\n")
void replyV1Safe('STDERR: ' + data);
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
  name: "command:configurewings",
  commands: ["configurewings"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
