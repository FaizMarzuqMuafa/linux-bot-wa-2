import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "cocokpasangan":
{

if (!text) return replyV1(\`Contoh : \${command} Dika|Novia\`)
let [nama1, nama2] = text.split\`|\`
let anu = await primbon.kecocokan_nama_pasangan(nama1, nama2)
if (anu.status == false) return replyV1(anu.message)
conn.sendImage(m.chat,  anu.message.gambar, \`• *Nama Anda :* \${anu.message.nama_anda}\\n• *Nama Pasangan :* \${anu.message.nama_pasangan}\\n• *Sisi Positif :* \${anu.message.sisi_positif}\\n• *Sisi Negatif :* \${anu.message.sisi_negatif}\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:cocokpasangan",
  commands: ["cocokpasangan"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
