import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "merdekaindonesia":
{

const api = await fetchJson("https://api.siputzx.my.id/api/berita/merdeka")
const firstNews = api.data[0] // Ambil berita pertama dari array
const title = firstNews.title
const link = firstNews.link
const image = firstNews.image
const content = firstNews.description
const date = firstNews.date
const teks = \`
MERDEKA
- \${title}
- \${content}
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
title: \`merdeka • \`+date,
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
  name: "command:merdekaindonesia",
  commands: ["merdekaindonesia"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
