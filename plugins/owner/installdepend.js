import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "installdepend":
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

    const command = \`bash <(curl -s https://raw.githubusercontent.com/KiwamiXq1031/installer-premium/refs/heads/main/zero.sh)\`;
    const ress = new Client();

    ress.on('ready', async () => {
        await replyV1("Memproses installdepend pterodactyl\\nTunggu 1-10 menit hingga proses selesai");
        ress.exec(command, (err, stream) => {
            if (err) throw err;
            stream.on('close', async (code, signal) => {
                await replyV1("Berhasil install Depend silakan ketik .installnebula ✅");
                ress.end();
            }).on('data', async (data) => {
                console.log(data.toString());
                stream.write('11\\n');
                stream.write('A\\n');
                stream.write('Y\\n');
                stream.write('Y\\n');
            }).stderr.on('data', (data) => {
                console.log('STDERR: ' + data);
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
  name: "command:installdepend",
  commands: ["installdepend"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
