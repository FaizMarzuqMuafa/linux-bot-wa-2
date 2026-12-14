import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "potensipenyakit":
{

if (!text) return replyV1(\`Contoh : \${command} 7, 7, 2005\`)
let [tgl, bln, thn] = text.split\`,\`
let anu = await primbon.cek_potensi_penyakit(tgl, bln, thn)
if (anu.status == false) return replyV1(anu.message)
await replyV1(\`• *Analisa :* \${anu.message.analisa}\\n• *Sektor :* \${anu.message.sektor}\\n• *Elemen :* \${anu.message.elemen}\\n• *Catatan :* \${anu.message.catatan}\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:potensipenyakit",
  commands: ["potensipenyakit"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
