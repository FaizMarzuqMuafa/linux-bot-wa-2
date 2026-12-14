import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "ramalnasib":
{

if (!text) return replyV1(\`Contoh : 7, 7, 2005\`)
let [tgl, bln, thn] = text.split\`,\`
let anu = await primbon.ramalan_nasib(tgl, bln, thn)
if (anu.status == false) return replyV1(anu.message)
await replyV1(\`• *Analisa :* \${anu.message.analisa}\\n• *Angka Akar :* \${anu.message.angka_akar}\\n• *Sifat :* \${anu.message.sifat}\\n• *Elemen :* \${anu.message.elemen}\\n• *Angka Keberuntungan :* \${anu.message.angka_keberuntungan}\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:ramalnasib",
  commands: ["ramalnasib"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
