import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "rezeki":
{

if (!text) return replyV1(\`Contoh : \${command} 7, 7, 2005\`)
let [tgl, bln, thn] = text.split\`,\`
let anu = await primbon.rejeki_hoki_weton(tgl, bln, thn)
if (anu.status == false) return replyV1(anu.message)
await replyV1(\`• *Lahir :* \${anu.message.hari_lahir}\\n• *Rezeki :* \${anu.message.rejeki}\\n• *Catatan :* \${anu.message.catatan}\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:rezeki",
  commands: ["rezeki"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
