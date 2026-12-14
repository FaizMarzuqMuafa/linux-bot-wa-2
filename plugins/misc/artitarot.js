import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "artitarot":
{

if (!text) return replyV1(\`Contoh : \${command} 7, 7, 2005\`)
let [tgl, bln, thn] = text.split\`,\`
let anu = await primbon.arti_kartu_tarot(tgl, bln, thn)
if (anu.status == false) return replyV1(anu.message)
conn.sendImage(m.chat, anu.message.image, \`• *Lahir :* \${anu.message.tgl_lahir}\\n• *Simbol Tarot :* \${anu.message.simbol_tarot}\\n• *Arti :* \${anu.message.arti}\\n• *Catatan :* \${anu.message.catatan}\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:artitarot",
  commands: ["artitarot"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
