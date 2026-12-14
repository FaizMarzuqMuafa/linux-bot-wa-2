import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "sindonewsindonesia":
{

const api = await fetchJson("https://api.siputzx.my.id/api/berita/sindonews")
const firstNews = api.data[0] // Ambil berita pertama dari array
const title = firstNews.title
const link = firstNews.link
const image = firstNews.imageUrl
const category = firstNews.category
const date = firstNews.timestamp
const teks = \`
SINDONEWS
- \${title}
- \${link}
\`
conn.sendMessage(m.chat, {text: teks, mentions: [m.sender],
contextInfo:{
mentionedJid:[m.sender],
isForwarded: false,
forwardedNewsletterMessageInfo: {
newsletterJid: null,
newsletterName: \`\`,
serverId: 200
},
externalAdReply: {
title: \`sindonews • \`+date,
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
  name: "command:sindonewsindonesia",
  commands: ["sindonewsindonesia"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
