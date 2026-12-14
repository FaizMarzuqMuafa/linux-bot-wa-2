import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "fengshui":
{

if (!text) return \`Contoh : \${command} Dika, 1, 2005\\n\\nNote : \${command} Nama, gender, tahun lahir\\nGender : 1 untuk laki-laki & 2 untuk perempuan\`
let [nama, gender, tahun] = text.split\`,\`
let anu = await primbon.perhitungan_feng_shui(nama, gender, tahun)
if (anu.status == false) return replyV1(anu.message)
await replyV1(\`• *Nama :* \${anu.message.nama}\\n• *Lahir :* \${anu.message.tahun_lahir}\\n• *Gender :* \${anu.message.jenis_kelamin}\\n• *Angka Kua :* \${anu.message.angka_kua}\\n• *Kelompok :* \${anu.message.kelompok}\\n• *Karakter :* \${anu.message.karakter}\\n• *Sektor Baik :* \${anu.message.sektor_baik}\\n• *Sektor Buruk :* \${anu.message.sektor_buruk}\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:fengshui",
  commands: ["fengshui"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
