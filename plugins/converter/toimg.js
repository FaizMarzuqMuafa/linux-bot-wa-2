import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "legacy-toimg":
{
if (!m.quoted) return replyV1("Reply sticker")

let media = await m.quoted.download()
await conn.sendMessage(m.chat, {
image: media
}, { quoted: m })
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:toimg",
  commands: ["legacy-toimg"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
