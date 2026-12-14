import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "nagahari":
{

if (!text) return replyV1(\`Contoh : \${command} 7, 7, 2005\`)
let [tgl, bln, thn] = text.split\`,\`
let anu = await primbon.rahasia_naga_hari(tgl, bln, thn)
if (anu.status == false) return replyV1(anu.message)
await replyV1(\`• *Hari Lahir :* \${anu.message.hari_lahir}\\n• *Tanggal Lahir :* \${anu.message.tgl_lahir}\\n• *Arah Naga Hari :* \${anu.message.arah_naga_hari}\\n• *Catatan :* \${anu.message.catatan}\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:nagahari",
  commands: ["nagahari"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
