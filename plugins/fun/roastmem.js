import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "roastmem":
{
if (!m.isGroup) return replyV1("Khusus grup")

let metadata = await conn.groupMetadata(m.chat)
let participants = metadata.participants

let member = participants[Math.floor(Math.random() * participants.length)].id

let roast = [
"Kalau malas itu olahraga, orang ini sudah atlet nasional.",
"Kalau otak dijual, mungkin masih segel dari pabrik.",
"Mukanya cocok jadi before iklan skincare.",
"Kalau jadi WiFi, sinyalnya cuma satu bar.",
"Orang ini kalau lomba tidur pasti juara dunia.",
"Kalau jadi Google pasti error 404.",
"Dia bukan jelek, cuma versi beta manusia.",
"Kalau jadi sinetron pasti judulnya 'Indahnya Kesabaran'.",
"Orang ini kalau jadi alarm pasti di-snooze terus.",
"Kalau jadi aplikasi pasti sering force close.",
"Dia ini bukannya bodoh, cuma lagi hemat mikir.",
"Kalau hidup itu game, dia masih di tutorial.",
"Orang ini kalau main petak umpet pasti dicari karena kasihan.",
"Kalau jadi charger pasti longgar.",
"Dia bukan lambat, cuma loading lama."
]

let hasil = roast[Math.floor(Math.random() * roast.length)]

await conn.sendMessage(m.chat,{
text:\`🔥 Roast Member

@\${member.split("@")[0]}

\${hasil}\`,
mentions:[member]
},{quoted:m})
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:roastmem",
  commands: ["roastmem"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
