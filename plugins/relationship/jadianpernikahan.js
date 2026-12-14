import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "jadianpernikahan":
{

if (!text) return replyV1(\`Contoh : \${command} 6, 12, 2020\`)
let [tgl, bln, thn] = text.split\`,\`
let anu = await primbon.tanggal_jadian_pernikahan(tgl, bln, thn)
if (anu.status == false) return replyV1(anu.message)
await replyV1(\`• *Tanggal Pernikahan :* \${anu.message.tanggal}\\n• *karakteristik :* \${anu.message.karakteristik}\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:jadianpernikahan",
  commands: ["jadianpernikahan"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
