import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "karakter":
{

if (!text) return replyV1(\`Contoh : \${command} Dika, 7, 7, 2005\`)
let [nama, tgl, bln, thn] = text.split\`,\`
let anu = await primbon.sifat_karakter_tanggal_lahir(nama, tgl, bln, thn)
if (anu.status == false) return replyV1(anu.message)
await replyV1(\`• *Nama :* \${anu.message.nama}\\n• *Lahir :* \${anu.message.tgl_lahir}\\n• *Garis Hidup :* \${anu.message.garis_hidup}\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:karakter",
  commands: ["karakter"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
