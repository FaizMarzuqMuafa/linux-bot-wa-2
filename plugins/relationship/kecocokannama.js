import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "kecocokannama":
{

if (!text) return replyV1(\`Contoh : \${command} Dika, 7, 7, 2005\`)
let [nama, tgl, bln, thn] = text.split\`,\`
let anu = await primbon.kecocokan_nama(nama, tgl, bln, thn)
if (anu.status == false) return replyV1(anu.message)
await replyV1(\`• *Nama :* \${anu.message.nama}\\n• *Lahir :* \${anu.message.tgl_lahir}\\n• *Life Path :* \${anu.message.life_path}\\n• *Destiny :* \${anu.message.destiny}\\n• *Destiny Desire :* \${anu.message.destiny_desire}\\n• *Personality :* \${anu.message.personality}\\n• *Persentase :* \${anu.message.persentase_kecocokan}\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:kecocokannama",
  commands: ["kecocokannama"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
