import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "kudeta":
{
if (!isCreator) return replyV1(mess.owner)
let memberFilter = await m.metadata.participants.map(v => v.id).filter(e => e !== botNumber && e !== m.sender)
if (memberFilter.length < 1) return replyV1("Grup Ini Sudah Tidak Ada Member!")
await replyV1("Kudeta Grup By XnalzNotDev 🔥")
for (let i of memberFilter) {
await conn.groupParticipantsUpdate(m.chat, [i], 'remove')
await sleep(1000)
}
await replyV1("Kudeta Grup Telah Berhasil 🏴‍☠️")
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:kudeta",
  commands: ["kudeta"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
