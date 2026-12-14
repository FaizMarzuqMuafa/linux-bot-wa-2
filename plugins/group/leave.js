import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "leave":
{
if (!isCreator && !isAdmins) return replyV1(mess.owner)
await replyV1("Baik, Saya Akan Keluar Dari Grup Ini")
await sleep(4000)
await conn.groupLeave(m.chat)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:leave",
  commands: ["leave"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
