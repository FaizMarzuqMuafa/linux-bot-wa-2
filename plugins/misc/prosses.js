import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "prosses":
{
if (!isCreator) return replyV1(mess.owner)
if (!q) return replyV1(example("jasa install panel"))
let teks = \`📦 \${text}
⏰ \${tanggal(Date.now())}

*Testimoni :*
\${linkSaluran}

*Marketplace :*
\${linkGrup}\`
await conn.sendMessage(m.chat, {text: teks, mentions: [m.sender], contextInfo: {
externalAdReply: {
title: \`Dana Masuk ✅\`,
body: \`Bentar ya Lagi dirposes\`,
thumbnailUrl: global.image.ReplyStore,
sourceUrl: linkSaluran,
}}}, {quoted: m})
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:prosses",
  commands: ["prosses"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
