import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "jpm3":
{
if (!isCreator) return replyV1(mess.owner)
if (!q) return replyV1(example("teks dengan mengirim foto"))
if (!/image/.test(mime)) return replyV1(example("teks dengan mengirim foto"))
const allgrup = await conn.groupFetchAllParticipating()
const res = await Object.keys(allgrup)
let count = 0
const teks = text
const jid = m.chat
const rest = await conn.downloadAndSaveMediaMessage(qmsg)
await replyV1(\`Memproses *jpm* testimoni Ke \${res.length} grup\`)
for (let i of res) {
if (global.db.groups[i] && global.db.groups[i].blacklistjpm && global.db.groups[i].blacklistjpm == true) continue
try {
await conn.sendMessage(i, {
  footer: \`© 2025 \${botname}\`,
    buttons: [
    {
    buttonId: ".owner", buttonText: { displayText: "Owner" }, type: 1
       }
   ],
  headerType: 1,
  viewOnce: true,
  image: await fs.readFileSync(rest),
  caption: \`\\n\${teks}\\n\`,
  contextInfo: {
   isForwarded: true,
   forwardedNewsletterMessageInfo: {
   newsletterJid: global.idSaluran,
   newsletterName: global.namaSaluran
   }
  },
}, {quoted: qtokoFake})
count += 1
} catch {}
await sleep(global.delayJpm)
}
await fs.unlinkSync(rest)
await conn.sendMessage(jid, {text: \`*Jpm Telah Selsai ✅*\\nTotal grup yang berhasil dikirim pesan : \${count}\`}, {quoted: m})
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:jpm3",
  commands: ["jpm3"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
