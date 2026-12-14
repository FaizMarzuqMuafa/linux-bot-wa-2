import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "pushkontak2":
{
if (!isOwner) return replyV1(mess.owner)
if (!m.isGroup) return replyV1(mess.group)
if (!text) return replyV1(example("pesannya"))
const teks = text
const jidawal = m.chat
const data = await conn.groupMetadata(m.chat)
const halls = await data.participants.filter(v => v.id.endsWith('.net')).map(v => v.id)
await replyV1(\`Memproses pushkontak ke \${halls.length} member grup\`)
for (let mem of halls) {
if (mem !== botNumber && mem.split("@")[0] !== global.owner) {
await conn.sendMessage(mem, {text: teks}, {quoted: qlocPush })
await sleep(global.delayPushkontak)
}}

await conn.sendMessage(jidawal, {text: \`Berhasil Pushkontak ✅\\nTotal member berhasil dikirim pesan : \${halls.length}\`}, {quoted: m})
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:pushkontak2",
  commands: ["pushkontak2"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
