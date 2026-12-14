import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "antara":
{

const api = await fetchJson("https://api.siputzx.my.id/api/berita/antara")
const firstNews = api.data[0] // Ambil berita pertama dari array
const title = firstNews.title
const link = firstNews.link
const image = firstNews.image
const category = firstNews.category
const artikel = firstNews.type
const teks = \`
ANTARA
- \${title}
- \${link}
\`
conn.sendMessage(m.chat, {text: teks, mentions: [m.sender],
contextInfo:{
mentionedJid:[m.sender],
isForwarded: false,
forwardedNewsletterMessageInfo: {
newsletterJid: qtoko,
newsletterName: \`ANTARA\`,
serverId: 200
},
externalAdReply: {
title: \`antara • \`+artikel,
thumbnailUrl: image,
renderLargerThumbnail: true,
mediaType: 1,
previewType: 1,
sourceUrl: link,
}}
}, {quoted: qtoko })
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:antara",
  commands: ["antara"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
