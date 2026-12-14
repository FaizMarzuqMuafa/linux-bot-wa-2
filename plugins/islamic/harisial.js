import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "harisial":
{

if (!text) return replyV1(\`Contoh : \${command} 7, 7, 2005\`)
let [tgl, bln, thn] = text.split\`,\`
let anu = await primbon.primbon_hari_naas(tgl, bln, thn)
if (anu.status == false) return replyV1(anu.message)
await replyV1(\`• *Hari Lahir :* \${anu.message.hari_lahir}\\n• *Tanggal Lahir :* \${anu.message.tgl_lahir}\\n• *Hari Naas :* \${anu.message.hari_naas}\\n• *Info :* \${anu.message.catatan}\\n• *Catatan :* \${anu.message.info}\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:harisial",
  commands: ["harisial"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
