import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "arahrejeki":
{

if (!text) return replyV1(\`Contoh : \${command} 7, 7, 2005\`)
let [tgl, bln, thn] = text.split\`,\`
let anu = await primbon.primbon_arah_rejeki(tgl, bln, thn)
if (anu.status == false) return replyV1(anu.message)
await replyV1(\`• *Hari Lahir :* \${anu.message.hari_lahir}\\n• *tanggal Lahir :* \${anu.message.tgl_lahir}\\n• *Arah Rezeki :* \${anu.message.arah_rejeki}\\n• *Catatan :* \${anu.message.catatan}\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:arahrejeki",
  commands: ["arahrejeki"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
