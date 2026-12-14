import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "reactspam":
{
if (!m.quoted) return replyV1("Reply pesan dulu")

let emoji = ["🔥","😂","🗿","😈","😎","💀","🤖","⚡","👑","🚀","🥶","🤡"," 👾","❤️‍🔥","🔰","🤍"]

for (let e of emoji) {
await conn.sendMessage(m.chat, {
react: {
text: e,
key: m.quoted.key
}
})
await new Promise(r => setTimeout(r, 400)) // delay biar ga limit
}
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:reactspam",
  commands: ["reactspam"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
