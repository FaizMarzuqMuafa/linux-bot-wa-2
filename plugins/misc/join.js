import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "join":
{
if (!isCreator) return replyV1(mess.owner)
if (!text) return replyV1(example("linkgcnya"))
if (!text.includes("chat.whatsapp.com")) return replyV1("Link tautan tidak valid")
let result = text.split('https://chat.whatsapp.com/')[1]
let id = await conn.groupAcceptInvite(result)
await replyV1(\`Berhasil bergabung ke dalam grup \${id}\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:join",
  commands: ["join"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
