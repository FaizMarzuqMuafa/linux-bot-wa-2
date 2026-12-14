import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "masasubur":
{

if (!text) return replyV1(\`Contoh : \${command} 12, 1, 2022, 28\\n\\nNote : \${command} hari pertama menstruasi, siklus\`)
let [tgl, bln, thn, siklus] = text.split\`,\`
let anu = await primbon.masa_subur(tgl, bln, thn, siklus)
if (anu.status == false) return replyV1(anu.message)
await replyV1(\`• *Hasil :* \${anu.message.result}\\n• *Catatan :* \${anu.message.catatan}\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:masasubur",
  commands: ["masasubur"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
