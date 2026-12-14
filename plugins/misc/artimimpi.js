import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "artimimpi":
{

if (!text) return replyV1(\`Contoh : \${command} belanja\`)
let anu = await primbon.tafsir_mimpi(text)
if (anu.status == false) return replyV1(anu.message)
await replyV1(\`• *Mimpi :* \${anu.message.mimpi}\\n• *Arti :* \${anu.message.arti}\\n• *Solusi :* \${anu.message.solusi}\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:artimimpi",
  commands: ["artimimpi"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
