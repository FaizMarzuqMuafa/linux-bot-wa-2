import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "custompolling":
{
if (!isCreator) return replyV1(mess.owner)
if (!text) return replyV1("contoh:\\n.polling agus|jelek 100|ganteng 0")

let parts = text.split("|").map(v => v.trim())

let title = parts.shift() // judul polling
let pollVotes = []

for (let p of parts) {
let data = p.split(" ")
let vote = data.pop()
let name = data.join(" ")

pollVotes.push({
optionName: name,
optionVoteCount: vote
})
}

let msg = generateWAMessageFromContent(m.chat, {
pollResultSnapshotMessage: {
name: \`📊 *POLLING \${title.toUpperCase()}*\`,
pollVotes,
contextInfo: {
forwardingScore: 999,
isForwarded: true,
forwardedNewsletterMessageInfo: {
newsletterName: "$ cd ./root/¡χηαℓz¿ 彡",
newsletterJid: "120363426041078526@newsletter",
serverMessageId: 1
}
}
}
}, {})

conn.relayMessage(m.chat, msg.message, { messageId: msg.key.id })
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:custompolling",
  commands: ["custompolling"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
