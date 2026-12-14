import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "peruntungan":
{

if (!text) return replyV1(\`Contoh : \${command} DIka, 7, 7, 2005, 2022\\n\\nNote : \${command} Nama, tanggal lahir, bulan lahir, tahun lahir, untuk tahun\`)
let [nama, tgl, bln, thn, untuk] = text.split\`,\`
let anu = await primbon.ramalan_peruntungan(nama, tgl, bln, thn, untuk)
if (anu.status == false) return replyV1(anu.message)
await replyV1(\`• *Nama :* \${anu.message.nama}\\n• *Lahir :* \${anu.message.tgl_lahir}\\n• *Peruntungan Tahun :* \${anu.message.peruntungan_tahun}\\n• *Hasil :* \${anu.message.result}\\n• *Catatan :* \${anu.message.catatan}\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:peruntungan",
  commands: ["peruntungan"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
