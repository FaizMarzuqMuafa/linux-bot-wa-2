import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "idgrup":
{
if (!m.isGroup) return replyV1("Fitur ini hanya untuk grup")

let id = m.chat

let msg = generateWAMessageFromContent(m.chat, {
viewOnceMessage: {
message: {
interactiveMessage: {

header: {
title: "ID GROUP",
hasMediaAttachment: false
},

body: {
text: \`ID Grup : \${id}\`
},

footer: {
text: "\`created by: XNALZNOTDEV\`"
},

nativeFlowMessage: {
buttons: [
{
name: "cta_copy",
buttonParamsJson: JSON.stringify({
display_text: "Copy ID",
copy_code: id
})
}
]
}

}
}
}
}, { quoted: m })
await conn.relayMessage(msg.key.remoteJid, msg.message, { messageId: msg.key.id })

}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:idgrup",
  commands: ["idgrup"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
