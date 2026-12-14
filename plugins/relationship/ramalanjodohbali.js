import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "ramalanjodohbali":
{

if (!text) return replyV1(\`Contoh : \${command} Dika, 7, 7, 2005, Novia, 16, 11, 2004\`)
let [nama1, tgl1, bln1, thn1, nama2, tgl2, bln2, thn2] = text.split\`,\`
let anu = await primbon.ramalan_jodoh_bali(nama1, tgl1, bln1, thn1, nama2, tgl2, bln2, thn2)
if (anu.status == false) return replyV1(anu.message)
await replyV1(\`• *Nama Anda :* \${anu.message.nama_anda.nama}\\n• *Lahir Anda :* \${anu.message.nama_anda.tgl_lahir}\\n• *Nama Pasangan :* \${anu.message.nama_pasangan.nama}\\n• *Lahir Pasangan :* \${anu.message.nama_pasangan.tgl_lahir}\\n• *Hasil :* \${anu.message.result}\\n• *Catatan :* \${anu.message.catatan}\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:ramalanjodohbali",
  commands: ["ramalanjodohbali"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
