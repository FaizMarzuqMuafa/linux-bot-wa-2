import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "artinama":
{

if (!text) return replyV1(\`Contoh : \${command} Dika Ardianta\`)
let anu = await primbon.arti_nama(text)
if (anu.status == false) return replyV1(anu.message)
await replyV1(\`• *Nama :* \${anu.message.nama}\\n• *Arti :* \${anu.message.arti}\\n• *Catatan :* \${anu.message.catatan}\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:artinama",
  commands: ["artinama"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
