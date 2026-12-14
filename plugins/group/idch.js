import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "legacy-idch":
{
if (!text) return replyV1(example("linkchnya 🤨"))
if (!text.includes("https://whatsapp.com/channel/")) return replyV1("Link tautan tidak valid")
let result = text.split('https://whatsapp.com/channel/')[1]
let res = await conn.newsletterMetadata("invite", result)
let teks = \`
* *ID :* \${res.id}
* *Nama :* \${res.name}
* *Total Pengikut :* \${res.subscribers}
* *Status :* \${res.state}
* *Verified :* \${res.verification == "VERIFIED" ? "Terverifikasi" : "Tidak"}

> \\\`ᴄʀᴇᴀᴛᴇᴅ ʙʏ: 𝐗𝐧𝐚𝐥𝐳𝐍𝐨𝐭𝐃𝐞𝐯\\\` \`
let msgii = await generateWAMessageFromContent(m.chat, { viewOnceMessageV2Extension: { message: {
interactiveMessage: proto.Message.InteractiveMessage.create({
body: proto.Message.InteractiveMessage.Body.create({
text: teks
}),
nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.create({
buttons: [{
"name": "cta_copy",
"buttonParamsJson": \`{\\"display_text\\":\\"Copy ID Channel\\",\\"id\\":\\"123456789\\",\\"copy_code\\":\\"\${res.id}\\"}\`
}]
})
})}
}}, {userJid: m.sender, quoted: m})
await conn.relayMessage(m.chat, msgii.message, {
messageId: msgii.key.id
})
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:idch",
  commands: ["legacy-idch"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
