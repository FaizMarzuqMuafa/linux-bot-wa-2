import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "keberuntungan":
{

if (!text) return replyV1(\`Contoh : \${command} Dika, 7, 7, 2005\`)
let [nama, tgl, bln, thn] = text.split\`,\`
let anu = await primbon.potensi_keberuntungan(nama, tgl, bln, thn)
if (anu.status == false) return replyV1(anu.message)
await replyV1(\`• *Nama :* \${anu.message.nama}\\n• *Lahir :* \${anu.message.tgl_lahir}\\n• *Hasil :* \${anu.message.result}\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:keberuntungan",
  commands: ["keberuntungan"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
