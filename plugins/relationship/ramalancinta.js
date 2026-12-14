import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "ramalancinta":
{

if (!text) return replyV1(\`Contoh : \${command} Dika, 7, 7, 2005, Novia, 16, 11, 2004\`)
let [nama1, tgl1, bln1, thn1, nama2, tgl2, bln2, thn2] = text.split\`,\`
let anu = await primbon.ramalan_cinta(nama1, tgl1, bln1, thn1, nama2, tgl2, bln2, thn2)
if (anu.status == false) return replyV1(anu.message)
await replyV1(\`• *Nama Anda :* \${anu.message.nama_anda.nama}\\n• *Lahir Anda :* \${anu.message.nama_anda.tgl_lahir}\\n• *Nama Pasangan :* \${anu.message.nama_pasangan.nama}\\n• *Lahir Pasangan :* \${anu.message.nama_pasangan.tgl_lahir}\\n• *Sisi Positif :* \${anu.message.sisi_positif}\\n• *Sisi Negatif :* \${anu.message.sisi_negatif}\\n• *Catatan :* \${anu.message.catatan}\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:ramalancinta",
  commands: ["ramalancinta"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
