import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "taliwangke":
{

if (!text) return replyV1(\`Contoh : \${command} 7, 7, 2005\`)
let [tgl, bln, thn] = text.split\`,\`
let anu = await primbon.hari_sangar_taliwangke(tgl, bln, thn)
if (anu.status == false) return replyV1(anu.message)
await replyV1(\`• *Lahir :* \${anu.message.tgl_lahir}\\n• *Hasil :* \${anu.message.result}\\n• *Info :* \${anu.message.info}\\n• *Catatan :* \${anu.message.catatan}\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:taliwangke",
  commands: ["taliwangke"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
