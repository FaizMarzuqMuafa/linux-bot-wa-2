import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "sifatusaha":
{

if (!text) return replyV1(\`Contoh : \${prefix + command} 28, 12, 2021\`)
let [tgl, bln, thn] = text.split\`,\`
let anu = await primbon.sifat_usaha_bisnis(tgl, bln, thn)
if (anu.status == false) return replyV1(anu.message)
await replyV1(\`• *Lahir :* \${anu.message.hari_lahir}\\n• *Usaha :* \${anu.message.usaha}\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:sifatusaha",
  commands: ["sifatusaha"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
