import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "pekerjaan":
{

if (!text) return replyV1(\`Contoh : \${command} 7, 7, 2005\`)
let [tgl, bln, thn] = text.split\`,\`
let anu = await primbon.pekerjaan_weton_lahir(tgl, bln, thn)
if (anu.status == false) return replyV1(anu.message)
await replyV1(\`• *Lahir :* \${anu.message.hari_lahir}\\n• *Pekerjaan :* \${anu.message.pekerjaan}\\n• *Catatan :* \${anu.message.catatan}\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:pekerjaan",
  commands: ["pekerjaan"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
