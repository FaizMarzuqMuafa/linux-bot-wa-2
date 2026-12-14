import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';
import '../../library/tiktokInfo.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "tiktokslide":
{
try {

if (!text) return replyV1("contoh: .ttslide https://vt.tiktok.com/xxxxx")

await replyV1("⏳ Tunggu sebentar, sedang mengambil slide TikTok...")

const axios = (axiosModule.default ?? axiosModule)

let res = await axios.post("https://tikwm.com/api/", {
url: text
})

let data = res.data.data

if (!data.images || data.images.length === 0) {
return replyV1("❌ Video ini bukan TikTok slide")
}

const cards = await Promise.all(data.images.map(async (img, i) => ({
header: {
title: \`TikTok Slide #\${i+1}\`,
hasMediaAttachment: true,
imageMessage: (await generateWAMessageContent({
image: { url: img }
},{
upload: conn.waUploadToServer
})).imageMessage
},
body: {
text: \`Slide \${i+1} dari \${data.images.length}\`
},
footer: {
text: data.author.nickname
},
nativeFlowMessage: {
buttons: [
{
name: "cta_url",
buttonParamsJson: JSON.stringify({
display_text: "Buka TikTok",
url: text
})
}
]
}
})))

const msg = generateWAMessageFromContent(m.chat,{
viewOnceMessage:{
message:{
interactiveMessage: proto.Message.InteractiveMessage.fromObject({
body:{ text: formatTikTokInfo(tiktokInfoFromRaw(data), "TIKTOK - SLIDE") },
footer:{ text:"XnalzNotDev" },
carouselMessage:{ cards }
})
}
}
},{ quoted:m })

await conn.relayMessage(m.chat, msg.message, { messageId: msg.key.id })

await conn.sendMessage(m.chat,{
audio:{ url: data.music },
mimetype:"audio/mpeg",
ptt:false
},{ quoted:m })

} catch (err) {

console.log("❌ ERROR TTSLIDE:", err)
await replyV1("❌ gagal mengambil slide TikTok")

}

}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:tiktokslide",
  commands: ["tiktokslide"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
