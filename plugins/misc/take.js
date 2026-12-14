import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "take":
{
if (!m.quoted) return replyV1("reply sticker nya+namamu")

let mime = (m.quoted.msg || m.quoted).mimetype || ""
if (!/webp/.test(mime)) return replyV1("itu bukan sticker")

let media = await m.quoted.download()

let pack = text.split("|")[0] ? text.split("|")[0] : global.packname
let author = text.split("|")[1] ? text.split("|")[1] : global.author

await conn.sendAsSticker(m.chat, media, m, {
packname: pack,
author: author
})
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:take",
  commands: ["take"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
