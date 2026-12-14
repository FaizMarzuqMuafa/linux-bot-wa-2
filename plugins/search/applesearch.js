import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "applesearch":
{
if (!text) return replyV1("Contoh:\\n.applesearch xxxtentacion moonlight")

try {

const axios = (axiosModule.default ?? axiosModule)

let res = await axios.get(\`https://itunes.apple.com/search?term=\${encodeURIComponent(text)}&entity=song&limit=5\`)

let data = res.data.results

if (!data || data.length === 0) return replyV1("Lagu tidak ditemukan")

let caption = \`🎵 *APPLE SEARCH*\\n\\n\`

for (let i = 0; i < data.length; i++) {

if (i === 0) {

if (data[i].previewUrl) {
await conn.sendMessage(m.chat, {
audio: { url: data[i].previewUrl },
mimetype: "audio/mp4",
ptt: false,
contextInfo: {
externalAdReply: {
title: data[i].trackName,
body: data[i].artistName,
thumbnailUrl: data[i].artworkUrl100,
mediaType: 1,
renderLargerThumbnail: true,
sourceUrl: data[i].trackViewUrl
}
}
}, { quoted: m })
}

caption += \`*\${i+1}. \${data[i].trackName}*\\n\`
caption += \`👤 \${data[i].artistName}\\n\`
caption += \`🔗 \${data[i].trackViewUrl}\\n\\n\`

} else {

caption += \`*\${i+1}. \${data[i].trackName}*\\n\`
caption += \`👤 \${data[i].artistName}\\n\`
caption += \`🔗 \${data[i].trackViewUrl}\\n\\n\`

}

}

await replyV1(caption)

} catch (err) {
console.log("SPOTIFY SEARCH ERROR:", err.message)
await replyV1("Search lagu gagal")
}

}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:applesearch",
  commands: ["applesearch"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
