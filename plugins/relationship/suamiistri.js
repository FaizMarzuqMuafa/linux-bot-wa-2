import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "suamiistri":
{

if (!text) return replyV1(\`Contoh : \${command} Dika, 7, 7, 2005, Novia, 16, 11, 2004\`)
let [nama1, tgl1, bln1, thn1, nama2, tgl2, bln2, thn2] = text.split\`,\`
let anu = await primbon.suami_istri(nama1, tgl1, bln1, thn1, nama2, tgl2, bln2, thn2)
if (anu.status == false) return replyV1(anu.message)
await replyV1(\`• *Nama Suami :* \${anu.message.suami.nama}\\n• *Lahir Suami :* \${anu.message.suami.tgl_lahir}\\n• *Nama Istri :* \${anu.message.istri.nama}\\n• *Lahir Istri :* \${anu.message.istri.tgl_lahir}\\n• *Hasil :* \${anu.message.result}\\n• *Catatan :* \${anu.message.catatan}\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:suamiistri",
  commands: ["suamiistri"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
