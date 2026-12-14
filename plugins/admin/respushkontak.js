import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "respushkontak":
{
if (!isOwner) return
if (!text) return
if (!global.textpushkontak) return
const idgc = text
const teks = global.textpushkontak
const jidawal = m.chat
const data = await conn.groupMetadata(idgc)
const halls = await data.participants.filter(v => v.id.endsWith('.net')).map(v => v.id)
await replyV1(\`Memproses pushkontak ke dalam grup \${data.subject}\`)

for (let mem of halls) {
if (mem !== botNumber && mem.split("@")[0] !== global.owner) {
await conn.sendMessage(mem, {text: teks}, {quoted: qlocPush })
await sleep(global.delayPushkontak)
}}

delete global.textpushkontak
await conn.sendMessage(jidawal, {text: \`Berhasil Pushkontak ✅\\nTotal member berhasil dikirim pesan : \${halls.length}\`}, {quoted: m})
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:respushkontak",
  commands: ["respushkontak"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
