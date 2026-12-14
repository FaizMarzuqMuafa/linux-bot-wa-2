import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "wetonjawa":
{

if (!text) return replyV1(\`Contoh : \${command} 7, 7, 2005\`)
let [tgl, bln, thn] = text.split\`,\`
let anu = await primbon.weton_jawa(tgl, bln, thn)
if (anu.status == false) return replyV1(anu.message)
await replyV1(\`• *Tanggal :* \${anu.message.tanggal}\\n• *Jumlah Neptu :* \${anu.message.jumlah_neptu}\\n• *Watak Hari :* \${anu.message.watak_hari}\\n• *Naga Hari :* \${anu.message.naga_hari}\\n• *Jam Baik :* \${anu.message.jam_baik}\\n• *Watak Kelahiran :* \${anu.message.watak_kelahiran}\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:wetonjawa",
  commands: ["wetonjawa"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
